<script setup lang="ts">
import { useFetch } from "@/composables/useFetch";
import { useForm } from "@/composables/useForm";
import { onMounted, onUnmounted, ref, watch } from "vue";
import { calculateDepth, type Node } from "@/utils/treeUtils";

const canvasRef = ref<HTMLCanvasElement>();

const { data: treeData, execute: refetch } = useFetch<Node>("/api/nodes/root");

const { values, errors, touched, isValid, touch, reset } = useForm(
  { name: "", parentName: "" },
  (v) => {
    const errs: Record<string, string> = {};
    if (!v.name.length || v.name.length < 3) errs.name = "Too Short";
    if (v.parentName.length > 0 && v.parentName.length < 3)
      errs.parentName = "Too short";
    return errs;
  },
);

const {
  values: valuesDelete,
  errors: errorsDelete,
  touched: touchedDelete,
  isValid: isValidDelete,
  touch: touchDelete,
} = useForm({ name: "" }, (v) => {
  const errs: Record<string, string> = {};
  if (!v.name.length || v.name.length < 3) errs.name = "Too short";
  return errs;
});

const {
  data: addData,
  error,
  loading,
  execute: addNodeExecute,
} = useFetch<Node>(
  () => `/api/nodes/`,
  () => ({
    method: "POST",
    body: { name: values.name, parentName: values.parentName || null },
  }),
  { lazy: true },
);

const {
  error: deleteError,
  loading: deleteLoading,
  execute: deleteNodeExecute,
} = useFetch<Node>(
  () => `/api/nodes/${valuesDelete.name}`,
  () => ({
    method: "DELETE",
    body: { name: valuesDelete.name },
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


async function drawTree(
  ctx: CanvasRenderingContext2D,
  node: Node,
  depthMap: Record<string, number>,
  parent: Node | null = null,
  level = 0,
  x = 15,
) {
  const isLast = parent
    ? parent.children!.indexOf(node) === parent.children!.length - 1
    : true;
  const rowHeight = 25;
  const speed = 1;
  const toX = x + 30;
  const y = level * rowHeight;
  const toY = y + rowHeight;
  const nodeNameLength = ctx.measureText(node.name).width;

  if (isLast) {
    await drawLineTo(ctx, x, y + 5, x, toY, speed);
    await drawLineTo(ctx, x, toY, toX, toY, speed);
  } else {
    await drawLineTo(ctx, x, toY, toX, toY, speed);
  }
  ctx.strokeText(node.name, toX + 5, toY + 2.5);
  
  if (!node.children?.length) return;
  const depth = (depthMap[node.name] - depthMap[node.children[node.children?.length - 1].name] - 1 ) * rowHeight;
  if (node.children.length > 1) {
    await drawLineTo(
      ctx,
      toX + 5 + nodeNameLength / 2,
      toY + 5,
      toX + 5 + nodeNameLength / 2,
      toY + 5 + depth,
      speed,
    );
  }
  for (const child of node.children) {
    await drawTree(
      ctx,
      child,
      depthMap,
      node,
      level + 1,
      toX + 5 + nodeNameLength / 2,
    );
    level += depthMap[child.name];
  }
}

let ctx: CanvasRenderingContext2D | null = null;

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  canvas.width = 500;
  canvas.height = 500;
  ctx = canvas.getContext("2d")!;
});

watch(treeData, (node) => {
  if (!node || !ctx) return;
  cancelAnimationFrame(raf);
  ctx.clearRect(0, 0, 500, 500);
  const depthMap = calculateDepth(node);
  drawTree(ctx, node, depthMap);
});

watch(addData, () => { 
  refetch();
  reset();
});
watch(deleteLoading, (loading) => {
  if (loading || deleteError.value) return;
  refetch();
  reset();
});

watch(error, (err) => {
  if (!err) return;
  console.error("Add Node Error:", err);
});

async function addNode() {
  if (!isValid.value) return;
  await addNodeExecute();
}

async function deleteNode() {
  if (!isValidDelete.value) return;
  await deleteNodeExecute();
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
          v-model="valuesDelete.name"
          placeholder="Node Name"
          @blur="touchDelete('name')"
        />
        <span v-if="touchedDelete.name && errorsDelete.name">{{
          errorsDelete.name
        }}</span>
        <button type="submit" :disabled="!isValidDelete">Delete Node</button>
        <div v-show="deleteLoading" class="loading">Loading...</div>
        <div v-if="deleteError" class="error">{{ deleteError.message }}</div>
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
  height: 55vh;
  width: 55vw;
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
