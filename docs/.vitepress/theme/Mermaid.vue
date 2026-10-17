<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useData } from 'vitepress'

const props = defineProps<{ graph: string }>()

const { isDark } = useData()
const svg = ref('')
const failed = ref(false)

async function render() {
  const code = decodeURIComponent(props.graph)
  failed.value = false
  try {
    // 动态导入避免 SSR 构建阶段访问浏览器 API
    const mermaid = (await import('mermaid')).default
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      theme: isDark.value ? 'dark' : 'default',
    })
    const id = `mermaid-${Math.random().toString(36).slice(2)}`
    const { svg: out } = await mermaid.render(id, code)
    svg.value = out
  } catch {
    failed.value = true
    svg.value = ''
  }
}

onMounted(render)
watch(() => props.graph, render)
watch(isDark, render)
</script>

<template>
  <div class="mermaid-block">
    <div v-if="svg" class="mermaid-svg" v-html="svg"></div>
    <pre v-else-if="failed" class="mermaid-fallback">{{ decodeURIComponent(graph) }}</pre>
  </div>
</template>

<style scoped>
.mermaid-block {
  display: flex;
  justify-content: center;
  padding: 1rem 0;
  overflow-x: auto;
}
.mermaid-svg svg {
  max-width: 100%;
  height: auto;
}
.mermaid-fallback {
  padding: 1rem;
  overflow-x: auto;
  background: var(--vp-code-block-bg);
  border-radius: 8px;
}
</style>
