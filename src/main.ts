import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// 引入 Element Plus 和它的样式
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
// 引入图标库（可选但推荐，后续会用到）
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

const app = createApp(App)

// 使用 Element Plus
app.use(ElementPlus)
// 注册所有图标组件
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(router)
app.mount('#app')