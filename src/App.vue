<script setup lang="ts">
import { onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useLocalStorage } from "./composables/useLocalStorage";

const router = useRouter();
const route = useRoute();
const isAuthenticated = useLocalStorage("auth", false);
const username = useLocalStorage("username", "");

onMounted(() => router.replace("/"));
</script>

<template>
  <div id="shell">
    <header>
      <span id="brand">Tree UI</span>
      <button v-if="isAuthenticated" id="logout" @click="isAuthenticated = false; username = ''; router.replace('/')">
        Logout
      </button>
    </header>

    <main>
      <template v-if="!isAuthenticated && route.path === '/'">
        <div id="hero">
          <h1>Welcome to Tree UI</h1>
          <p>Visualize and manage your data as a tree.</p>
          <div id="hero-actions">
            <RouterLink to="/register">Register</RouterLink>
            <RouterLink to="/login">Login</RouterLink>
          </div>
        </div>
      </template>

      <template v-if="isAuthenticated && route.path === '/'">
        <div id="hero">
          <h1>Hello, <span id="user-name">{{ username }}</span></h1>
          <p>Your workspace is ready.</p>
          <RouterLink to="/tree">Open Tree</RouterLink>
        </div>
      </template>

      <RouterView />
    </main>
  </div>
</template>

<style>
*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #0f1117;
  color: #e2e8f0;
  min-height: 100vh;
}

#shell {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2rem;
  height: 56px;
  background: #1a1d27;
  border-bottom: 1px solid #2d3148;
}

#brand {
  font-size: 1.1rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: #a78bfa;
}

main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

#hero {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

h1 {
  font-size: 2.2rem;
  font-weight: 700;
  margin: 0;
  color: #f1f5f9;
}

#hero p {
  color: #94a3b8;
  margin: 0;
}

#user-name {
  color: #a78bfa;
}

#hero-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

a, a:visited, a:link {
  text-decoration: none;
  display: inline-block;
  padding: 0.5rem 1.25rem;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.95rem;
  transition: background 0.15s, box-shadow 0.15s;
  background: #a78bfa;
  color: #0f1117;
  border: none;
}

a:hover {
  background: #c4b5fd;
  box-shadow: 0 4px 14px rgba(167, 139, 250, 0.4);
}

button {
  padding: 0.4rem 1rem;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.15s, box-shadow 0.15s;
  background: #a78bfa;
  color: #0f1117;
  border: 1px solid #2d3148;
}

button:hover {
  background: #c4b5fd;
  box-shadow: 0 4px 14px rgba(167, 139, 250, 0.4);
}
form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 300px;
  margin: auto;
  padding: 20px;
}
input {
  padding: 5px;
  border: solid black 2px;
  border-radius: 8px;
}
span,
.error {
  color: #ad2c2c;
  font-size: 0.8em;
}
.loading {
  margin-top: 10px;
  font-size: 0.9em;
  color: #333;
}
</style>
