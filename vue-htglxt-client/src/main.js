import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import Mousetrap from 'mousetrap';
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'

import App from './App.vue'
import router from './router'
import './assets/main.scss'

// 全局配置 QuillEditor
const defaultEditorOptions = {
  modules: {
    clipboard: {
      matchVisual: false
    },
    history: {
      delay: 1000,
      maxStack: 100,
      userOnly: true
    },
    observer: {
      MutationRecord: 'characterData subtree',
      childList: true,
      attributes: true,
      subtree: true
    }
  }
}

// 创建应用实例
const app = createApp(App)

// 注册Element Plus图标
Object.entries(ElementPlusIconsVue).forEach(([key, component]) => {
  app.component(key, component)
})

// 配置Pinia
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

// 使用插件
app.use(pinia)
app.use(router)
app.use(ElementPlus, {
  locale: zhCn
})

// 快捷键绑定
Mousetrap.bind('ctrl+s', (e) => {
  e.preventDefault();
  const saveButton = document.querySelector('button[type="submit"]');
  if (saveButton) {
    saveButton.click();
  }
});

Mousetrap.bind('ctrl+shift+d', (e) => {
  e.preventDefault();
  const darkModeSwitch = document.querySelector('.el-switch');
  if (darkModeSwitch) {
    darkModeSwitch.click();
  }
});

Mousetrap.bind('ctrl+/', () => {
  alert('快捷键列表：\nCtrl+S: 保存文章\nCtrl+Shift+D: 切换深色模式\nCtrl+/: 显示快捷键帮助');
});

// 注册带全局配置的QuillEditor组件
app.component('quill-editor', {
  ...QuillEditor,
  props: {
    ...QuillEditor.props,
    options: {
      type: Object,
      default: () => defaultEditorOptions
    }
  }
})

// 挂载应用
app.mount('#app')