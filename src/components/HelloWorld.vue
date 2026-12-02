<script setup lang="ts">
defineProps<{
  msg: string;
}>();
</script>

<template>
  <div class="hello-world flex flex-col items-center">
    <h1 class="hello-world__title text-center text-[2.6rem] font-medium lg:text-left">{{ msg }}</h1>
    <h3 class="text-center text-[1.2rem] lg:text-left">
      You’ve successfully created a project with
      <a href="https://vite.dev/" rel="noopener" target="_blank">Vite</a> +
      <a href="https://vuejs.org/" rel="noopener" target="_blank">Vue 3</a>. What's next?
    </h3>
  </div>
</template>
