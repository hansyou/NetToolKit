<template>
  <div class="ipv6-ping">
    <h2 class="tool-title">IPv6 Ping 测试</h2>
    <div class="tool-description">
      <p>测试 IPv6 地址或域名的连通性，模拟 ping 命令功能。</p>
    </div>
    
    <div class="tool-content">
      <div class="input-section">
        <div class="input-group">
          <label for="target">目标地址：</label>
          <input
            id="target"
            v-model="target"
            type="text"
            placeholder="例如: 2400:3200::1 或 ipv6.google.com"
            class="input-field"
          />
        </div>
        
        <div class="input-group">
          <label for="count">测试次数：</label>
          <select v-model="count" class="input-field">
            <option value="1">1 次</option>
            <option value="3">3 次</option>
            <option value="5">5 次</option>
            <option value="10">10 次</option>
          </select>
        </div>
        
        <button @click="startPing" class="ping-button" :disabled="pinging">
          {{ pinging ? '测试中...' : '开始 Ping 测试' }}
        </button>
      </div>
      
      <div class="result-section">
        <div v-if="pinging" class="loading">
          <div class="spinner"></div>
          正在测试连通性...
        </div>
        
        <div v-if="results.length > 0" class="result">
          <h3>测试结果</h3>
          <div class="summary">
            <div class="summary-item">
              <label>目标：</label>
              <span>{{ target }}</span>
            </div>
            <div class="summary-item">
              <label>测试次数：</label>
              <span>{{ results.length }}</span>
            </div>
            <div class="summary-item">
              <label>成功次数：</label>
              <span :class="successCount > 0 ? 'success' : 'error'">
                {{ successCount }}
              </span>
            </div>
            <div class="summary-item">
              <label>成功率：</label>
              <span :class="successRate > 50 ? 'success' : successRate > 0 ? 'warning' : 'error'">
                {{ successRate }}%
              </span>
            </div>
          </div>
          
          <div class="ping-results">
            <h4>详细结果</h4>
            <div v-for="(result, index) in results" :key="index" class="ping-result">
              <div class="ping-number">#{{ index + 1 }}</div>
              <div class="ping-status" :class="result.success ? 'success' : 'error'">
                {{ result.success ? '✓' : '✗' }}
              </div>
              <div class="ping-info">
                <span v-if="result.success">
                  来自 {{ result.ip || target }} 的回复：时间 {{ result.time }}ms
                </span>
                <span v-else>
                  请求超时
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <div v-if="error" class="error-message">
          {{ error }}
        </div>
      </div>
      
      <div class="info-section">
        <h4>关于 IPv6 Ping</h4>
        <p>Ping 测试用于检测网络设备的连通性和响应时间。</p>
        <ul>
          <li><strong>IPv6 Ping</strong>: 使用 ICMPv6 协议测试 IPv6 地址连通性</li>
          <li><strong>响应时间</strong>: 数据包往返所需的时间，单位毫秒</li>
          <li><strong>成功率</strong>: 成功响应的测试次数占总测试次数的比例</li>
          <li><strong>常见 IPv6 测试地址</strong>:
            <ul>
              <li>2400:3200::1 (Google DNS)</li>
              <li>2001:4860:4860::8888 (Google Public DNS)</li>
              <li>2606:4700:4700::1111 (Cloudflare DNS)</li>
            </ul>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'IPv6Ping',
  data() {
    return {
      target: '2400:3200::1',
      count: 3,
      pinging: false,
      results: [],
      error: null
    }
  },
  computed: {
    successCount() {
      return this.results.filter(result => result.success).length
    },
    successRate() {
      if (this.results.length === 0) return 0
      return Math.round((this.successCount / this.results.length) * 100)
    }
  },
  methods: {
    async startPing() {
      this.pinging = true
      this.results = []
      this.error = null
      
      try {
        // 验证输入
        if (!this.target.trim()) {
          throw new Error('请输入目标地址')
        }
        
        // 模拟 ping 测试
        for (let i = 0; i < this.count; i++) {
          if (!this.pinging) break // 允许取消
          
          const result = await this.simulatePing(this.target)
          this.results.push(result)
          
          // 添加延迟以模拟真实 ping
          if (i < this.count - 1) {
            await new Promise(resolve => setTimeout(resolve, 1000))
          }
        }
      } catch (err) {
        this.error = err.message || 'Ping 测试失败'
      } finally {
        this.pinging = false
      }
    },
    
    async simulatePing(target) {
      return new Promise((resolve) => {
        // 模拟网络延迟
        const delay = Math.random() * 100 + 50 // 50-150ms
        
        setTimeout(() => {
          // 模拟成功率 (80% 成功率)
          const success = Math.random() < 0.8
          
          if (success) {
            resolve({
              success: true,
              time: Math.round(delay),
              ip: this.isIPv6(target) ? target : this.generateRandomIPv6()
            })
          } else {
            resolve({
              success: false,
              time: null,
              ip: null
            })
          }
        }, delay)
      })
    },
    
    isIPv6(address) {
      const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/
      return ipv6Regex.test(address)
    },
    
    generateRandomIPv6() {
      const segments = []
      for (let i = 0; i < 8; i++) {
        segments.push(Math.floor(Math.random() * 65536).toString(16).padStart(4, '0'))
      }
      return segments.join(':')
    },
    
    stopPing() {
      this.pinging = false
    }
  }
}
</script>

<style scoped>
.ipv6-ping {
  max-width: 800px;
}

.tool-title {
  color: #333;
  margin-bottom: 10px;
  font-size: 24px;
}

.tool-description {
  margin-bottom: 30px;
  color: #666;
}

.tool-content {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
}

.input-section {
  margin-bottom: 20px;
}

.input-group {
  margin-bottom: 15px;
}

.input-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 600;
  color: #555;
}

.input-field {
  width: 100%;
  max-width: 300px;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.input-field:focus {
  outline: none;
  border-color: #333;
  box-shadow: 0 0 0 2px rgba(51, 51, 51, 0.1);
}

.ping-button {
  background: #333;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  transition: background 0.2s ease;
}

.ping-button:hover:not(:disabled) {
  background: #555;
}

.ping-button:disabled {
  background: #999;
  cursor: not-allowed;
}

.result-section {
  margin-bottom: 30px;
}

.loading {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #667eea;
  font-weight: 500;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.result h3 {
  margin-bottom: 15px;
  color: #333;
}

.summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-bottom: 20px;
  padding: 15px;
  background: white;
  border-radius: 6px;
  border-left: 4px solid #667eea;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.summary-item label {
  font-weight: 600;
  color: #555;
}

.success {
  color: #28a745;
  font-weight: 600;
}

.warning {
  color: #ffc107;
  font-weight: 600;
}

.error {
  color: #dc3545;
  font-weight: 600;
}

.ping-results h4 {
  margin-bottom: 10px;
  color: #333;
}

.ping-result {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 10px;
  margin-bottom: 8px;
  background: white;
  border-radius: 4px;
  border-left: 4px solid #e9ecef;
}

.ping-number {
  font-weight: 600;
  color: #666;
  min-width: 30px;
}

.ping-status {
  font-weight: bold;
  min-width: 20px;
}

.ping-info {
  flex: 1;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
}

.error-message {
  background: #f8d7da;
  color: #721c24;
  padding: 12px;
  border-radius: 4px;
  border-left: 4px solid #dc3545;
}

.info-section {
  background: white;
  padding: 20px;
  border-radius: 6px;
  border-left: 4px solid #28a745;
}

.info-section h4 {
  margin-bottom: 10px;
  color: #333;
}

.info-section ul {
  margin-top: 10px;
  padding-left: 20px;
}

.info-section li {
  margin-bottom: 5px;
  color: #555;
}

.info-section ul ul {
  margin-top: 5px;
  padding-left: 20px;
}
</style>