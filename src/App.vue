<template>
  <div class="app-container">
    <header style="text-align: center; margin-bottom: 2rem;">
      <h1 style="font-size: 2.5rem; font-weight: 800; background: -webkit-linear-gradient(45deg, var(--primary-color), var(--accent-color)); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">
        Compiler GUI
      </h1>
      <p style="color: var(--text-secondary); margin-top: 0.5rem;">Lexical Scanner & Syntax Parser</p>
    </header>

    <div class="layout-grid">
      <!-- Left Column: Input and Lexical Table -->
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <CodeEditor @compile="handleCompile" />
        <TokenTable :tokens="tokens" />
      </div>

      <!-- Right Column: Syntax Tree -->
      <div style="display: flex; flex-direction: column;">
        <SyntaxTree :treeData="syntaxTree" :success="parseSuccess" :errors="parseErrors" style="flex-grow: 1;" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import CodeEditor from './components/CodeEditor.vue';
import TokenTable from './components/TokenTable.vue';
import SyntaxTree from './components/SyntaxTree.vue';
import { Scanner } from './scanner.js';
import { Parser } from './parser.js';

const tokens = ref([]);
const syntaxTree = ref(null);
const parseSuccess = ref(null);
const parseErrors = ref([]);

const handleCompile = (code) => {
  try {
    // Phase 1: Lexical Analysis
    const scanner = new Scanner(code);
    tokens.value = scanner.scan();

    // Phase 2: Syntax Analysis
    const parser = new Parser(tokens.value);
    const result = parser.parse();
    
    syntaxTree.value = result.root;
    parseSuccess.value = result.success;
    parseErrors.value = result.errors;
  } catch (error) {
    console.error(error);
    parseSuccess.value = false;
    parseErrors.value = [error.message];
  }
};
</script>

<style scoped>
.app-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.layout-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  align-items: start;
}

@media (max-width: 900px) {
  .layout-grid {
    grid-template-columns: 1fr;
  }
}
</style>
