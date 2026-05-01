<template>
  <div class="glass-panel animate-fade-in" style="padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; max-height: 600px; overflow-y: auto;">
    <div style="display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; background: var(--surface-color); padding-bottom: 1rem; z-index: 10;">
      <h2 style="font-size: 1.25rem; font-weight: 600; color: var(--accent-color);">
        Syntax Tree (AST)
      </h2>
      <div v-if="success !== null">
        <span v-if="success" style="color: #10b981; font-weight: 600; background: rgba(16, 185, 129, 0.1); padding: 0.25rem 0.75rem; border-radius: 4px;">
          ✓ Parsing Successful
        </span>
        <span v-else style="color: #ef4444; font-weight: 600; background: rgba(239, 68, 68, 0.1); padding: 0.25rem 0.75rem; border-radius: 4px;">
          ✗ Parsing Failed
        </span>
      </div>
    </div>
    
    <div v-if="errors && errors.length > 0" style="background: rgba(239, 68, 68, 0.1); border-left: 4px solid #ef4444; padding: 1rem; border-radius: 4px; margin-bottom: 1rem;">
      <h3 style="color: #fca5a5; font-weight: 600; margin-bottom: 0.5rem;">Syntax Errors:</h3>
      <ul style="list-style: inside; color: #f8fafc; font-family: monospace; font-size: 0.9rem;">
        <li v-for="(err, idx) in errors" :key="idx">{{ err }}</li>
      </ul>
    </div>

    <div class="tree-container" v-if="treeData">
      <SyntaxTreeNode :node="treeData" />
    </div>
    
    <div v-else-if="success === null" style="text-align: center; padding: 3rem; color: var(--text-secondary);">
      Compile code to generate the Syntax Tree.
    </div>
  </div>
</template>

<script setup>
import SyntaxTreeNode from './SyntaxTreeNode.vue';

defineProps({
  treeData: {
    type: Object,
    default: null
  },
  success: {
    type: Boolean,
    default: null
  },
  errors: {
    type: Array,
    default: () => []
  }
});
</script>

<style scoped>
.tree-container {
  overflow-x: auto;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}
</style>
