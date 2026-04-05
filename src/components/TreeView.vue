<script setup lang="ts">
import { useFetch } from "@/composables/useFetch";
import { useForm } from "@/composables/useForm";
import { onMounted, onUnmounted, ref, watch } from "vue";

type Node = {
  name: string;
  parentId: number | null;
  children?: Node[];
};

const canvasRef = ref<HTMLCanvasElement>();

const { data: treeData, execute: refetch } = useFetch<Node>("/api/nodes");

const { values, errors, touched, isValid, touch, reset } = useForm(
  { name: "", parentName: "" },
  (v) => {
    const errs: Record<string, string> = {};
    if (!v.name.length || v.name.length < 3)
      errs.name = "Name is required and must be at least 3 characters";
    if (v.parentName.length > 0 && v.parentName.length < 3)
      errs.parentName = "Too short";
    return errs;
  },
);

const { data: addData, error, loading, execute: addNodeExecute } = useFetch<Node>(
  () => `/api/nodes/${values.name}`,
  () => ({
    method: "POST",
    body: { name: values.name, parentName: values.parentName || null },
  }),
  { lazy: true },
);

let raf: number;

function drawLineTo(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  speed = 2,
  color = "#c4b5fd",
): Promise<void> {
  return new Promise((resolve) => {
    const dx = toX - fromX;
    const dy = toY - fromY;
    const dist = Math.hypot(dx, dy);
    const steps = dist / speed;

    let step = 0;
    let prevX = fromX;
    let prevY = fromY;

    function tick() {
      step++;
      const t = Math.min(step / steps, 1);
      const x = fromX + dx * t;
      const y = fromY + dy * t;

      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(x, y);
      ctx.strokeStyle = color;
      ctx.stroke();

      prevX = x;
      prevY = y;

      if (t < 1) raf = requestAnimationFrame(tick);
      else resolve();
    }

    raf = requestAnimationFrame(tick);
  });
}

function flattenTree(node: Node): Node[] {
  const nodes: Node[] = [];
  function traverse(n: Node) {
    nodes.push(n);
    n.children?.forEach(traverse);
  }
  traverse(node);
  return nodes;
}

async function drawTree(
  ctx: CanvasRenderingContext2D,
  node: Node,
  parent: Node | null = null,
  level = 0,
  x = 15,
) {
  const isLast = parent
    ? parent.children!.indexOf(node) === parent.children!.length - 1
    : true;
  const toX = x + 30;
  const y = level * 25;
  const toY = y + 25;
  const nodeNameLength = ctx.measureText(node.name).width;
  if (isLast) {
    await drawLineTo(ctx, x, y + 5, x, toY, 0.5);
    await drawLineTo(ctx, x, toY, toX, toY, 0.5);
    ctx.strokeText(node.name, toX + 5, toY + 2.5);
  } else {
    await drawLineTo(ctx, x, toY, toX, toY, 0.5);
    ctx.strokeText(node.name, toX + 5, toY + 2.5);
  }
  if (!node.children?.length) return;
  const nodes = flattenTree(node);
  const depth = (nodes.length - nodes.indexOf(node)) * 25;
  if (node.children.length > 1) {
    await drawLineTo(
      ctx,
      toX + 5 + nodeNameLength / 2,
      toY + 5,
      toX + 5 + nodeNameLength / 2,
      toY + 5 + depth,
      0.5,
    );
  }
  for (const child of node.children) {
    await drawTree(ctx, child, node, level + 1, toX + 5 + nodeNameLength / 2);
    level += depth / 25;
  }
}

let ctx: CanvasRenderingContext2D | null = null

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  canvas.width = 500;
  canvas.height = 500;
  ctx = canvas.getContext("2d")!;
});

watch(treeData, (node) => {
  if (!node || !ctx) return;
  ctx.clearRect(0, 0, 500, 500);
  drawTree(ctx, node);
});

watch(addData, (node) => {
  if (!node || !ctx) return;
  refetch();
  reset();
});

async function addNode() {
  if (!isValid.value) return
  await addNodeExecute()
}

async function deleteNode() {
  if (!isValid.value) return
  await addNodeExecute()
}

onUnmounted(() => cancelAnimationFrame(raf));
</script>

<template>
  <div id="tree-view">
    <canvas ref="canvasRef" />
    <div id="tree-controls">
      <form @submit.prevent="addNode">
        <input
          v-model="values.name"
          placeholder="Node Name"
          @blur="touch('name')"
        />
        <span v-if="touched.name && errors.name">{{ errors.name }}</span>
        <input
          v-model="values.parentName"
          placeholder="Parent Name (optional)"
          @blur="touch('parentName')"
        />
        <span v-if="touched.parentName && errors.parentName">{{
          errors.parentName
        }}</span>
        <button type="submit" :disabled="!isValid">Add Node</button>
        <div v-show="loading" class="loading">Loading...</div>
        <div v-if="error" class="error">{{ error.message }}</div>
      </form>
      <form @submit.prevent="deleteNode">
        <input
          v-model="values.name"
          placeholder="Node Name"
          @blur="touch('name')"
        />
        <span v-if="touched.name && errors.name">{{ errors.name }}</span>        
        <button type="submit" :disabled="!isValid">Delete Node</button>
        <div v-show="loading" class="loading">Loading...</div>
        <div v-if="error" class="error">{{ error.message }}</div>
      </form>
    </div>
  </div>
</template>

<style scoped>
#tree-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
}

canvas {
  display: block;
  border: 1px solid #2d3148;
  border-radius: 8px;
}
#tree-controls {
  display: flex;
  gap: 2rem;
}
form {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}
</style>
