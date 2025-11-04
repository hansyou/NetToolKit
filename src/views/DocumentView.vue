<template>
  <div class="document-view">
    <div class="sidebar">
      <h3 class="sidebar-title">文档工具</h3>
      <ul class="tool-menu">
        <li
          v-for="tool in documentTools"
          :key="tool.id"
          :class="{ active: currentTool === tool.id }"
          @click="switchTool(tool.id)"
        >
          <span class="tool-icon">📝</span>
          {{ tool.name }}
        </li>
      </ul>
    </div>
    <div class="content">
      <router-view />
    </div>
  </div>
</template>

<script>
export default {
  name: 'DocumentView',
  data() {
    return {
      documentTools: [
        { id: 'markdown-editor', name: 'Markdown 编辑器' },
        { id: 'json-formatter', name: 'JSON 格式化' }
      ],
      currentTool: 'markdown-editor'
    }
  },
  methods: {
    switchTool(toolId) {
      this.currentTool = toolId
      this.$router.push(`/document/${toolId}`)
    }
  },
  watch: {
    '$route.path': {
      handler(newPath) {
        const toolMatch = newPath.match(/\/document\/([^/]+)/)
        if (toolMatch) {
          this.currentTool = toolMatch[1]
        }
      },
      immediate: true
    }
  }
}
</script>

<style scoped>
.document-view {
  display: flex;
  height: 100%;
}

.sidebar {
  width: 250px;
  background: #fafafa;
  border-right: 1px solid #e0e0e0;
  padding: 20px 0;
}

.sidebar-title {
  padding: 0 20px 15px;
  margin-bottom: 15px;
  border-bottom: 1px solid #e0e0e0;
  color: #333;
  font-size: 16px;
  font-weight: 600;
}

.tool-menu {
  list-style: none;
}

.tool-menu li {
  padding: 12px 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 10px;
  border-left: 3px solid transparent;
  color: #666;
}

.tool-menu li:hover {
  background: #f0f0f0;
  color: #333;
}

.tool-menu li.active {
  background: white;
  color: #333;
  border-left-color: #333;
  font-weight: 500;
}

.tool-icon {
  font-size: 14px;
}

.content {
  flex: 1;
  padding: 20px;
  background: white;
  overflow-y: auto;
}
</style>