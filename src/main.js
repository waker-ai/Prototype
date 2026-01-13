import { createApp } from 'vue'

// 1. 引入全局样式 (包含 Tailwind CSS)
// 注意：确保这里的路径和文件名与你上面创建的 CSS 文件一致
import './style.css'

// 2. 引入根组件
import App from './App.vue'

// 3. 创建并挂载应用
createApp(App).mount('#app')