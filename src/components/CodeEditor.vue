<template>
  <div class="glass-panel p-6 flex flex-col gap-4 animate-fade-in" style="padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem;">
    <div style="display: flex; justify-content: space-between; align-items: center;">
      <h2 style="font-size: 1.25rem; font-weight: 600; color: var(--accent-color);">Source Code</h2>
      <button class="glass-button" @click="emitCompile">
        Compile & Parse
      </button>
    </div>
    <textarea 
      class="glass-input" 
      v-model="code" 
      rows="12" 
      placeholder="Enter your code here...&#10;&#10;Example:&#10;a = xy;&#10;b = yy;&#10;x = 0;&#10;WHILE (b > 0) {&#10;    IF (b > 0) z = z + 5;&#10;    a = 2 * a;&#10;    b = b / 2;&#10;}"
    ></textarea>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const emit = defineEmits(['compile']);

const code = ref(`a = xy;
b = yy;
x = 0;
WHILE (b > 0) {
    IF (b > 0) z = z + 5;
    a = 2 * a;
    b = b / 2;
}`);

const emitCompile = () => {
  emit('compile', code.value);
};
</script>

<style scoped>
textarea {
  resize: vertical;
  min-height: 200px;
}
</style>
