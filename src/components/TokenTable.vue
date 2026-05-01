<template>
  <div class="glass-panel animate-fade-in" style="padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; max-height: 400px; overflow-y: auto;">
    <h2 style="font-size: 1.25rem; font-weight: 600; color: var(--accent-color); position: sticky; top: 0; background: var(--surface-color); padding-bottom: 1rem; z-index: 10;">
      Lexical Table (Tokens)
    </h2>
    <div class="table-container">
      <table style="width: 100%; border-collapse: collapse; text-align: left;">
        <thead>
          <tr style="border-bottom: 1px solid var(--border-color); color: var(--text-secondary);">
            <th style="padding: 0.75rem 0.5rem;">Token</th>
            <th style="padding: 0.75rem 0.5rem;">Type</th>
            <th style="padding: 0.75rem 0.5rem;">Line</th>
            <th style="padding: 0.75rem 0.5rem;">Col</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(token, index) in tokens" :key="index" style="border-bottom: 1px solid rgba(255, 255, 255, 0.05); transition: background 0.2s;" class="hover:bg-slate-800/50">
            <td style="padding: 0.75rem 0.5rem; font-family: 'Fira Code', monospace; color: var(--primary-color);">{{ token.value }}</td>
            <td style="padding: 0.75rem 0.5rem; font-size: 0.875rem;">
              <span class="type-badge" :class="token.type.replace(/\s+/g, '-').toLowerCase()">
                {{ token.type }}
              </span>
            </td>
            <td style="padding: 0.75rem 0.5rem; color: var(--text-secondary);">{{ token.line }}</td>
            <td style="padding: 0.75rem 0.5rem; color: var(--text-secondary);">{{ token.column }}</td>
          </tr>
          <tr v-if="tokens.length === 0">
            <td colspan="4" style="text-align: center; padding: 2rem; color: var(--text-secondary);">
              No tokens generated yet. Click compile.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
defineProps({
  tokens: {
    type: Array,
    required: true,
    default: () => []
  }
});
</script>

<style scoped>
.table-container {
  overflow-x: auto;
}

tbody tr:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

.type-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.1);
}

.type-badge.identifier { background: rgba(59, 130, 246, 0.2); color: #93c5fd; }
.type-badge.keyword { background: rgba(16, 185, 129, 0.2); color: #6ee7b7; }
.type-badge.number { background: rgba(245, 158, 11, 0.2); color: #fcd34d; }
.type-badge.operator { background: rgba(236, 72, 153, 0.2); color: #f9a8d4; }
.type-badge.relational-operator { background: rgba(168, 85, 247, 0.2); color: #d8b4fe; }
.type-badge.symbol { background: rgba(100, 116, 139, 0.2); color: #cbd5e1; }
.type-badge.eof { background: rgba(239, 68, 68, 0.2); color: #fca5a5; }
</style>
