import { createApp } from 'vue'
import App from './App.vue'
import router from './router' // 引入路由
import ElementPlus from 'element-plus' // 引入 Element Plus UI库
import 'element-plus/dist/index.css' // 引入 Element Plus 样式

const app = createApp(App)

app.use(router) // 挂载路由
app.use(ElementPlus) // 挂载UI组件库
app.mount('#app')