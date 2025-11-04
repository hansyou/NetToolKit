<template>
  <header class="top-bar">
    <div class="logo">
      <h1>工具集</h1>
    </div>
    <nav class="nav-menu">
      <ul>
        <li
          v-for="category in categories"
          :key="category.id"
          :class="{ active: currentCategory === category.id }"
          @click="switchCategory(category.id)"
        >
          {{ category.name }}
        </li>
      </ul>
    </nav>
  </header>
</template>

<script>
export default {
  name: 'TopBar',
  data() {
    return {
      categories: [
        { id: 'network', name: '网络' },
        { id: 'document', name: '文档' }
      ],
      currentCategory: 'network'
    }
  },
  methods: {
    switchCategory(categoryId) {
      this.currentCategory = categoryId
      this.$router.push(`/${categoryId}`)
    }
  },
  watch: {
    '$route.path': {
      handler(newPath) {
        if (newPath.startsWith('/network')) {
          this.currentCategory = 'network'
        } else if (newPath.startsWith('/document')) {
          this.currentCategory = 'document'
        }
      },
      immediate: true
    }
  }
}
</script>

<style scoped>
.top-bar {
  background: white;
  color: #333;
  padding: 0 20px;
  display: flex;
  align-items: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  height: 60px;
  border-bottom: 1px solid #e0e0e0;
}

.logo h1 {
  font-size: 20px;
  font-weight: 600;
  margin-right: 40px;
  color: #333;
}

.nav-menu ul {
  list-style: none;
  display: flex;
  gap: 20px;
}

.nav-menu li {
  padding: 10px 20px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s ease;
  font-weight: 500;
  color: #666;
}

.nav-menu li:hover {
  background: #f5f5f5;
  color: #333;
}

.nav-menu li.active {
  background: #f0f0f0;
  color: #333;
  border-bottom: 2px solid #333;
}
</style>