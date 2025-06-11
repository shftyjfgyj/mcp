const editorConfig = {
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

// ... 在 template 中更新 quill-editor 组件