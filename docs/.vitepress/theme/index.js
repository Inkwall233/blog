import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import Mermaid from './Mermaid.vue'

export default {
  ...DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('Mermaid', Mermaid)
  },
}