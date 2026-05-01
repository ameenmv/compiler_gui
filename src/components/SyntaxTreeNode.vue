<template>
  <div class="tree-node">
    <div class="node-content" :class="{ 'leaf': isLeaf, 'terminal': isTerminal }">
      <span class="node-name">{{ node.name }}</span>
      <span class="node-value" v-if="node.value"> : {{ node.value }}</span>
    </div>
    <div class="children" v-if="node.children && node.children.length > 0">
      <SyntaxTreeNode 
        v-for="(child, index) in node.children" 
        :key="index" 
        :node="child" 
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  node: {
    type: Object,
    required: true
  }
});

const isLeaf = computed(() => !props.node.children || props.node.children.length === 0);
const isTerminal = computed(() => ['Identifier', 'Number', 'Keyword', 'Symbol', 'Operator', 'Relop', 'ε'].includes(props.node.name));
</script>

<style scoped>
.tree-node {
  margin-left: 20px;
  position: relative;
}

.tree-node::before {
  content: '';
  position: absolute;
  top: -10px;
  bottom: 0;
  left: -10px;
  width: 1px;
  background-color: var(--border-color);
}

.tree-node:last-child::before {
  height: 25px;
}

.node-content {
  padding: 4px 8px;
  margin: 4px 0;
  border-radius: 6px;
  display: inline-block;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
  font-size: 0.9rem;
}

.node-content::before {
  content: '';
  position: absolute;
  top: 50%;
  left: -10px;
  width: 10px;
  height: 1px;
  background-color: var(--border-color);
}

.terminal {
  background: rgba(16, 185, 129, 0.1);
  border-color: rgba(16, 185, 129, 0.3);
  color: #6ee7b7;
}

.node-name {
  font-weight: 600;
}

.node-value {
  color: var(--text-secondary);
  font-family: 'Fira Code', monospace;
}

.children {
  display: flex;
  flex-direction: column;
}
</style>
