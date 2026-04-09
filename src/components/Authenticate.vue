<script setup lang="ts">
import { watch } from "vue";
import { useRouter } from "vue-router";
import { useForm } from "@/composables/useForm";
import { useFetch } from "@/composables/useFetch";
import { useLocalStorage } from "@/composables/useLocalStorage";

const props = defineProps<{ mode: "login" | "register" }>();
const router = useRouter();

const auth = useLocalStorage("auth", false);
const storedUsername = useLocalStorage("username", "");

const { values, errors, touched, isValid, touch, reset } = useForm(
  { username: "", password: "" },
  (v) => {
    const errs: Record<string, string> = {};
    if (!v.username.includes("@")) errs.username = "Invalid email";
    if (v.password.length < 8) errs.password = "Too short";
    return errs;
  },
);

const { data, error, loading, execute } = useFetch(
  `/api/auth/${props.mode}`,
  () => ({
    method: "POST",
    body: { username: values.username, password: values.password },
  }),
  { lazy: true },
);

async function submit() {
  await execute();
}

watch(data, (val: unknown) => {
  if (!val || typeof val !== "object") return;
  const token = (val as Record<string, unknown>).token;
  if (typeof token !== "string") return;
  localStorage.setItem("token", token);
  auth.value = true;
  storedUsername.value = values.username;
  router.replace("/tree");
});
</script>

<template>
  <form @submit.prevent="isValid && submit()">
    <h2>{{ mode === "login" ? "Login" : "Register" }}</h2>

    <input
      v-model="values.username"
      @blur="touch('username')"
      placeholder="Username"
    />
    <span v-if="touched.username && errors.username">{{
      errors.username
    }}</span>

    <input
      v-model="values.password"
      type="password"
      @blur="touch('password')"
      placeholder="Password"
    />
    <span v-if="touched.password && errors.password">{{
      errors.password
    }}</span>

    <div style="display: flex; gap: 10px; margin-top: 10px; justify-content: space-between; width: 15vw; align-self: center;">
      <button type="submit" :disabled="!isValid">Submit</button>
      <button type="button" @click="reset">Reset</button>
    </div>
    <div v-show="loading" class="loading">Loading...</div>
    <div v-if="error" class="error">{{ error.message }}</div>
  </form>
</template>

<style scoped>

</style>
