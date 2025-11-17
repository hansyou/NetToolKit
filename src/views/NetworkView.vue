<template>
  <div class="network-view">
    <div class="sidebar">
      <h3 class="sidebar-title">网络工具</h3>
      <div class="tool-categories">
        <!-- 网站检测功能 -->
        <div class="category">
          <h4 class="category-title">实用工具</h4>
          <ul class="tool-menu">
            <li
              :class="{ active: currentTool === 'website-check' }"
              @click="switchTool('website-check')"
            >
              <span class="tool-icon">🌐</span>
              网站检测
            </li>
          </ul>
        </div>
        
        <!-- IPv4 分类 -->
        <div class="category">
          <h4 class="category-title">IPv4</h4>
          <ul class="tool-menu">
            <li
              v-for="tool in ipv4Tools"
              :key="tool.id"
              :class="{ active: currentTool === tool.id }"
              @click="switchTool(tool.id)"
            >
              <span class="tool-icon">{{ getToolIcon(tool.id) }}</span>
              {{ tool.name }}
            </li>
          </ul>
        </div>
        
        <!-- IPv6 分类 -->
        <div class="category">
          <h4 class="category-title">IPv6</h4>
          <ul class="tool-menu">
            <li
              v-for="tool in ipv6Tools"
              :key="tool.id"
              :class="{ active: currentTool === tool.id }"
              @click="switchTool(tool.id)"
            >
              <span class="tool-icon">{{ getToolIcon(tool.id) }}</span>
              {{ tool.name }}
            </li>
          </ul>
        </div>
      </div>
    </div>
    <div class="content">
      <router-view />
    </div>
  </div>
</template>

<script>
export default {
  name: 'NetworkView',
  data() {
    return {
      ipv4Tools: [
        { id: 'ipv4-address-query', name: '地址查询' },
        { id: 'ipv4-dns', name: 'DNS 查询' },
        { id: 'ipv4-subnet-calc', name: '网段计算' },
        { id: 'ipv4-ping', name: 'Ping 测试' },
      ],
      ipv6Tools: [
        { id: 'ipv6-check', name: '地址查询' },
        { id: 'ipv6-dns', name: 'DNS 查询' },
        { id: 'ipv6-ping', name: 'Ping 测试' },
      ],
      currentTool: 'website-check'
    }
  },
  methods: {
    switchTool(toolId) {
      this.currentTool = toolId
      this.$router.push(`/network/${toolId}`)
    },
    
    getToolIcon(toolId) {
      const iconMap = {
        // 网站检测
        'website-check': '🌐',
        
        // IPv4 工具
        'ipv4-address-query': '📍',
        'ipv4-dns': '🔍',
        'ipv4-subnet-calc': '📊',
        'ipv4-ping': '📡',
        
        // IPv6 工具
        'ipv6-check': '📍',
        'ipv6-dns': '🔍',
        'ipv6-ping': '📡'
      }
      return iconMap[toolId] || '🔧'
    }
  },
  watch: {
    '$route.path': {
      handler(newPath) {
        const toolMatch = newPath.match(/\/network\/([^/]+)/)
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
.network-view {
  display: flex;
  height: 100%;
  width: 100%;
}

.sidebar {
  width: 250px;
  min-width: 250px;
  background: #fafafa;
  border-right: 1px solid #e0e0e0;
  padding: 20px 0;
  overflow-y: auto;
}

.sidebar-title {
  padding: 0 20px 15px;
  margin-bottom: 15px;
  border-bottom: 1px solid #e0e0e0;
  color: #333;
  font-size: 16px;
  font-weight: 600;
}

.tool-categories {
  padding: 0 10px;
}

.category {
  margin-bottom: 20px;
}

.category-title {
  padding: 8px 10px;
  margin: 0;
  color: #666;
  font-size: 14px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid #e0e0e0;
}

.tool-menu {
  list-style: none;
  margin: 0;
  padding: 0;
}

.tool-menu li {
  padding: 10px 10px 10px 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 10px;
  border-left: 3px solid transparent;
  color: #666;
  border-radius: 4px;
  margin: 2px 0;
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
  min-height: 100%;
  width: 100%;
  overflow-y: auto;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .network-view {
    flex-direction: column;
  }
  
  .sidebar {
    width: 100%;
    min-width: 100%;
    border-right: none;
    border-bottom: 1px solid #e0e0e0;
  }
  
  .content {
    padding: 15px;
  }
}

@media (max-width: 480px) {
  .sidebar {
    padding: 15px 0;
  }
  
  .sidebar-title {
    padding: 0 15px 10px;
    font-size: 14px;
  }
  
  .tool-menu li {
    padding: 8px 10px 8px 15px;
  }
  
  .content {
    padding: 10px;
  }
}
</style>