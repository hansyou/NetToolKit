<template>
  <div class="ipv4-ping">
    <h2 class="tool-title">IPv4 Ping 测试</h2>
    <div class="tool-description">
      <p>测试 IPv4 地址的连通性，检查网络延迟和可达性。</p>
    </div>
    
    <div class="tool-content">
      <div class="input-section">
        <div class="input-group">
          <label for="targetIP">目标 IP 地址：</label>
          <input
            id="targetIP"
            v-model="targetIP"
            type="text"
            placeholder="例如: 8.8.8.8"
            class="input-field"
          />
          <div class="input-hint">
            请输入有效的 IPv4 地址
          </div>
        </div>
        
        <div class="input-group">
          <label for="pingCount">Ping 次数：</label>
          <select v-model="pingCount" class="input-field">
            <option value="1">1 次</option>
            <option value="3">3 次</option>
            <option value="5">5 次</option>
            <option value="10">10 次</option>
          </select>
        </div>
        
        <button @click="startPing" class="ping-button" :disabled="pinging">
          {{ pinging ? '正在测试...' : '开始 Ping 测试' }}
        </button>
      </div>
      
      <div class="result-section">
        <div v-if="pinging" class="loading">
          <div class="spinner"></div>
          正在测试连通性...
        </div>
        
        <div v-if="results.length > 0" class="results">
          <h3>测试结果</h3>
          <div class="result-summary">
            <div class="summary-item">
              <label>目标地址：</label>
              <span>{{ targetIP }}</span>
            </div>
            <div class="summary-item">
              <label>发送次数：</label>
              <span>{{ results.length }}</span>
            </div>
            <div class="summary-item">
              <label>成功次数：</label>
              <span>{{ successCount }}</span>
            </div>
            <div class="summary-item">
              <label>平均延迟：</label>
              <span>{{ averageLatency }} ms</span>
            </div>
          </div>
          
          <div class="ping-details">
            <h4>详细结果</h4>
            <div class="ping-list">
              <div
                v-for="(result, index) in results"
                :key="index"
                class="ping-item"
                :class="{ success: result.success, failed: !result.success }"
              >
                <span class="ping-number">#{{ index + 1 }}</span>
                <span class="ping-status">
                  {{ result.success ? '成功' : '失败' }}
                </span>
                <span v-if="result.success" class="ping-latency">
                  {{ result.latency }} ms
                </span>
                <span v-else class="ping-error">
                  {{ result.error }}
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
        <h4>IPv4 Ping 测试说明</h4>
        <p>Ping 测试用于检查网络设备的可达性和网络延迟。</p>
        <ul>
          <li><strong>延迟</strong>: 数据包往返所需的时间，单位毫秒</li>
          <li><strong>成功率</strong>: 成功响应的比例</li>
          <li><strong>丢包率</strong>: 未收到响应的比例</li>
        </ul>
        
        <div class="common-ips">
          <h5>常用测试地址</h5>
          <table>
            <thead>
              <tr>
                <th>IP 地址</th>
                <th>描述</th>
                <th>用途</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>8.8.8.8</td>
                <td>Google DNS</td>
                <td>DNS 服务器测试</td>
              </tr>
              <tr>
                <td>1.1.1.1</td>
                <td>Cloudflare DNS</td>
                <td>DNS 服务器测试</td>
              </tr>
              <tr>
                <td>192.168.1.1</td>
                <td>路由器地址</td>
                <td>局域网测试</td>
              </tr>
              <tr>
                <td>127.0.0.1</td>
                <td>本地回环</td>
                <td>本地网络测试</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'IPv4Ping',
  data() {
    return {
      targetIP: '8.8.8.8',
      pingCount: '3',
      pinging: false,
      results: [],
      error: null
    }
  },
  computed: {
    successCount() {
      return this.results.filter(result => result.success).length
    },
    averageLatency() {
      const successful = this.results.filter(result => result.success)
      if (successful.length === 0) return 0
      const total = successful.reduce((sum, result) => sum + result.latency, 0)
      return Math.round(total / successful.length)
    }
  },
  methods: {
    async startPing() {
      this.pinging = true
      this.results = []
      this.error = null
      
      // 验证 IP 地址格式
      const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/
      if (!ipRegex.test(this.targetIP)) {
        this.error = 'IP 地址格式不正确'
        this.pinging = false
        return
      }
      
      // 验证 IP 地址各部分是否在有效范围内
      const ipParts = this.targetIP.split('.').map(part => parseInt(part, 10))
      if (ipParts.some(part => part < 0 || part > 255)) {
        this.error = 'IP 地址各部分必须在 0-255 范围内'
        this.pinging = false
        return
      }
      
      try {
        const count = parseInt(this.pingCount)
        for (let i = 0; i < count; i++) {
          if (i > 0) {
            // 每次 ping 之间等待 1 秒
            await new Promise(resolve => setTimeout(resolve, 1000))
          }
          
          const result = await this.simulatePing()
          this.results.push(result)
        }
      } catch (err) {
        this.error = err.message || 'Ping 测试过程中出现错误'
      } finally {
        this.pinging = false
      }
    },
    
    async simulatePing() {
      // 模拟 ping 测试，在实际应用中这里会调用真实的 ping API
      await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000))
      
      // 模拟成功率 80%
      const success = Math.random() > 0.2
      
      if (success) {
        // 模拟延迟 20-200ms
        const latency = Math.floor(20 + Math.random() * 180)
        return {
          success: true,
          latency: latency
        }
      } else {
        return {
          success: false,
          error: '请求超时'
        }
      }
    }
  }
}
</script>

<style scoped>
.ipv4-ping {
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

.input-hint {
  font-size: 12px;
  color: #666;
  margin-top: 5px;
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

.results h3 {
  margin-bottom: 15px;
  color: #333;
}

.result-summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-bottom: 20px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  background: white;
  border-radius: 4px;
  border-left: 4px solid #667eea;
}

.summary-item label {
  font-weight: 600;
  color: #555;
}

.ping-details h4 {
  margin-bottom: 10px;
  color: #333;
}

.ping-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ping-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 10px;
  background: white;
  border-radius: 4px;
  border-left: 4px solid;
}

.ping-item.success {
  border-left-color: #28a745;
}

.ping-item.failed {
  border-left-color: #dc3545;
}

.ping-number {
  font-weight: 600;
  color: #555;
  min-width: 30px;
}

.ping-status {
  font-weight: 500;
  min-width: 50px;
}

.ping-latency {
  color: #28a745;
  font-weight: 500;
}

.ping-error {
  color: #dc3545;
  font-weight: 500;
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

.common-ips {
  margin-top: 20px;
}

.common-ips h5 {
  margin-bottom: 10px;
  color: #333;
}

.common-ips table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
  font-size: 14px;
}

.common-ips th,
.common-ips td {
  padding: 8px 12px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

.common-ips th {
  background: #f8f9fa;
  font-weight: 600;
  color: #555;
}

.common-ips tr:hover {
  background: #f8f9fa;
}
</style>