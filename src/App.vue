<template>
  <div id="app">
    <TopBar />
    <div class="main-container">
      <router-view />
    </div>
  </div>
</template>

<script>
import TopBar from './components/TopBar.vue'

export default {
  name: 'App',
  components: {
    TopBar
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f5f5f5;
  color: #333;
}

#app {
  height: 100vh;
  display: flex;
  flex-direction: column;
  width: 100%;
}

.main-container {
  flex: 1;
  display: flex;
  overflow: auto;
  width: 100%;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .main-container {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  body {
    font-size: 14px;
  }
}
</style>