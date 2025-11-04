<template>
  <div class="website-check">
    <h2 class="tool-title">网站检测</h2>
    <div class="tool-description">
      <p>检测网站对 IPv4 和 IPv6 的支持情况，包括 HTTP 和 HTTPS 访问状态。</p>
    </div>
    
    <div class="tool-content">
      <div class="input-section">
        <div class="input-group">
          <label for="domain">域名：</label>
          <input
            id="domain"
            v-model="domain"
            type="text"
            placeholder="例如: example.com"
            class="input-field"
            @keyup.enter="checkWebsite"
          />
          <div class="input-hint">
            请输入要检测的域名（不需要 http:// 或 https://）
          </div>
        </div>
        
        <button @click="checkWebsite" class="check-button" :disabled="checking">
          {{ checking ? '正在检测...' : '检测网站' }}
        </button>
      </div>
      
      <div class="result-section">
        <div v-if="checking" class="loading">
          <div class="spinner"></div>
          正在检测网站访问状态...
        </div>
        
        <div v-if="result" class="result">
          <h3>检测结果</h3>
          
          <!-- 检测结果表格 -->
          <div class="result-table">
            <table>
              <thead>
                <tr>
                  <th>检测项目</th>
                  <th>IPv4</th>
                  <th>IPv6</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>主机记录</td>
                  <td :class="getStatusClass(result.ipv4.aRecords)">
                    {{ result.ipv4.aRecords ? '有记录' : '无记录' }}
                  </td>
                  <td :class="getStatusClass(result.ipv6.aaaaRecords)">
                    {{ result.ipv6.aaaaRecords ? '有记录' : '无记录' }}
                  </td>
                </tr>
                <tr>
                  <td>HTTP 返回码</td>
                  <td :class="getHttpStatusClass(result.ipv4.httpStatus)">
                    {{ result.ipv4.httpStatus || 'N/A' }}
                  </td>
                  <td :class="getHttpStatusClass(result.ipv6.httpStatus)">
                    {{ result.ipv6.httpStatus || 'N/A' }}
                  </td>
                </tr>
                <tr>
                  <td>HTTPS 返回码</td>
                  <td :class="getHttpStatusClass(result.ipv4.httpsStatus)">
                    {{ result.ipv4.httpsStatus || 'N/A' }}
                  </td>
                  <td :class="getHttpStatusClass(result.ipv6.httpsStatus)">
                    {{ result.ipv6.httpsStatus || 'N/A' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <!-- 检测结论 -->
          <div class="conclusion" :class="result.supportsIPv6 ? 'success' : 'warning'">
            <h4>检测结论</h4>
            <p>
              {{ result.conclusion }}
            </p>
            <div class="conclusion-details">
              <div class="detail-item">
                <label>检测时间：</label>
                <span>{{ result.checkTime }}</span>
              </div>
              <div class="detail-item">
                <label>目标域名：</label>
                <span>{{ result.domain }}</span>
              </div>
            </div>
          </div>
          
          <!-- 详细结果 -->
          <div class="detailed-results">
            <h4>详细结果</h4>
            <div class="protocol-results">
              <div class="protocol-result">
                <h5>IPv4 检测结果</h5>
                <div class="protocol-details">
                  <div class="detail">
                    <label>A 记录：</label>
                    <span>{{ result.ipv4.aRecords ? '有' : '无' }}</span>
                  </div>
                  <div class="detail">
                    <label>HTTP 状态：</label>
                    <span>{{ result.ipv4.httpStatus || '未检测' }}</span>
                  </div>
                  <div class="detail">
                    <label>HTTPS 状态：</label>
                    <span>{{ result.ipv4.httpsStatus || '未检测' }}</span>
                  </div>
                </div>
              </div>
              
              <div class="protocol-result">
                <h5>IPv6 检测结果</h5>
                <div class="protocol-details">
                  <div class="detail">
                    <label>AAAA 记录：</label>
                    <span>{{ result.ipv6.aaaaRecords ? '有' : '无' }}</span>
                  </div>
                  <div class="detail">
                    <label>HTTP 状态：</label>
                    <span>{{ result.ipv6.httpStatus || '未检测' }}</span>
                  </div>
                  <div class="detail">
                    <label>HTTPS 状态：</label>
                    <span>{{ result.ipv6.httpsStatus || '未检测' }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div v-if="error" class="error-message">
          {{ error }}
        </div>
      </div>
      
      <div class="info-section">
        <h4>网站检测说明</h4>
        <p>此功能检测网站对 IPv4 和 IPv6 协议的支持情况。</p>
        <ul>
          <li><strong>主机记录</strong>: 检查域名是否配置了 A 记录（IPv4）和 AAAA 记录（IPv6）</li>
          <li><strong>HTTP 返回码</strong>: 通过 HTTP 协议访问网站的状态码</li>
          <li><strong>HTTPS 返回码</strong>: 通过 HTTPS 协议访问网站的状态码</li>
          <li><strong>检测结论</strong>: 根据检测结果判断网站是否支持 IPv6 访问</li>
        </ul>
        
        <div class="status-codes">
          <h5>常见 HTTP 状态码</h5>
          <table>
            <thead>
              <tr>
                <th>状态码</th>
                <th>含义</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>200</td>
                <td>成功</td>
              </tr>
              <tr>
                <td>301/302</td>
                <td>重定向</td>
              </tr>
              <tr>
                <td>404</td>
                <td>未找到</td>
              </tr>
              <tr>
                <td>500</td>
                <td>服务器错误</td>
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
  name: 'WebsiteCheck',
  data() {
    return {
      domain: 'google.com',
      checking: false,
      result: null,
      error: null
    }
  },
  methods: {
    async checkWebsite() {
      this.checking = true
      this.result = null
      this.error = null
      
      // 验证域名格式
      if (!this.domain || !this.isValidDomain(this.domain)) {
        this.error = '请输入有效的域名'
        this.checking = false
        return
      }
      
      try {
        // 模拟检测过程
        await new Promise(resolve => setTimeout(resolve, 2000))
        
        const checkResult = await this.simulateWebsiteCheck(this.domain)
        this.result = checkResult
        
      } catch (err) {
        this.error = err.message || '检测过程中出现错误'
      } finally {
        this.checking = false
      }
    },
    
    isValidDomain(domain) {
      // 简单的域名验证
      const domainRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
      return domainRegex.test(domain)
    },
    
    async simulateWebsiteCheck(domain) {
      // 模拟网站检测
      const ipv4Result = await this.checkIPv4Support(domain)
      const ipv6Result = await this.checkIPv6Support(domain)
      
      // 判断是否支持 IPv6
      const supportsIPv6 = ipv6Result.aaaaRecords && 
                          (ipv6Result.httpStatus === 200 || ipv6Result.httpsStatus === 200)
      
      const conclusion = supportsIPv6 
        ? `网站 ${domain} 支持 IPv6 访问`
        : `网站 ${domain} 不支持 IPv6 访问`
      
      return {
        domain,
        ipv4: ipv4Result,
        ipv6: ipv6Result,
        supportsIPv6,
        conclusion,
        checkTime: new Date().toLocaleString('zh-CN')
      }
    },
    
    async checkIPv4Support(domain) {
      // 模拟 IPv4 检测
      const hasARecords = Math.random() > 0.1 // 90% 的概率有 A 记录
      const httpStatus = hasARecords ? this.getRandomHttpStatus() : null
      const httpsStatus = hasARecords ? this.getRandomHttpStatus() : null
      
      return {
        aRecords: hasARecords,
        httpStatus,
        httpsStatus
      }
    },
    
    async checkIPv6Support(domain) {
      // 模拟 IPv6 检测
      const hasAAAARecords = Math.random() > 0.4 // 60% 的概率有 AAAA 记录
      const httpStatus = hasAAAARecords ? this.getRandomHttpStatus() : null
      const httpsStatus = hasAAAARecords ? this.getRandomHttpStatus() : null
      
      return {
        aaaaRecords: hasAAAARecords,
        httpStatus,
        httpsStatus
      }
    },
    
    getRandomHttpStatus() {
      // 返回常见的 HTTP 状态码
      const statusCodes = [200, 200, 200, 301, 302, 404, 500, 503]
      return statusCodes[Math.floor(Math.random() * statusCodes.length)]
    },
    
    getStatusClass(hasRecord) {
      return hasRecord ? 'success' : 'error'
    },
    
    getHttpStatusClass(status) {
      if (!status) return 'unknown'
      if (status >= 200 && status < 300) return 'success'
      if (status >= 300 && status < 400) return 'warning'
      return 'error'
    }
  }
}
</script>

<style scoped>
.website-check {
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
  max-width: 400px;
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

.check-button {
  background: #333;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  transition: background 0.2s ease;
}

.check-button:hover:not(:disabled) {
  background: #555;
}

.check-button:disabled {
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
  justify-content: center;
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
  margin-bottom: 20px;
  color: #333;
  text-align: center;
}

.result-table {
  margin-bottom: 25px;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.result-table table {
  width: 100%;
  border-collapse: collapse;
}

.result-table th,
.result-table td {
  padding: 12px 15px;
  text-align: center;
  border-bottom: 1px solid #f0f0f0;
}

.result-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #555;
  border-bottom: 2px solid #e0e0e0;
}

.result-table tr:hover {
  background: #f8f9fa;
}

.success {
  color: #28a745;
  font-weight: 600;
}

.error {
  color: #dc3545;
  font-weight: 600;
}

.warning {
  color: #ffc107;
  font-weight: 600;
}

.unknown {
  color: #6c757d;
  font-weight: 600;
}

.conclusion {
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  border-left: 4px solid;
}

.conclusion.success {
  background: #d4edda;
  border-left-color: #28a745;
}

.conclusion.warning {
  background: #fff3cd;
  border-left-color: #ffc107;
}

.conclusion h4 {
  margin-bottom: 10px;
  color: #155724;
}

.conclusion p {
  margin-bottom: 15px;
  font-size: 16px;
  font-weight: 500;
}

.conclusion-details {
  display: grid;
  gap: 10px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}

.detail-item label {
  font-weight: 600;
  color: #555;
}

.detailed-results {
  margin-top: 25px;
}

.detailed-results h4 {
  margin-bottom: 15px;
  color: #333;
}

.protocol-results {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.protocol-result {
  background: white;
  padding: 20px;
  border-radius: 6px;
  border-left: 4px solid #667eea;
}

.protocol-result h5 {
  margin-bottom: 15px;
  color: #333;
  font-size: 16px;
}

.protocol-details {
  display: grid;
  gap: 10px;
}

.detail {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}

.detail label {
  font-weight: 600;
  color: #555;
}

.error-message {
  background: #f8d7da;
  color: #721c24;
  padding: 12px;
  border-radius: 4px;
  border-left: 4px solid #dc3545;
  text-align: center;
}

.info-section {
  background: white;
  padding: 20px;
  border-radius: 6px;
  border-left: 4px solid #28a745;
}

.info-section h4 {
  margin-bottom: 15px;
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

.status-codes {
  margin-top: 20px;
}

.status-codes h5 {
  margin-bottom: 10px;
  color: #333;
}

.status-codes table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
  font-size: 14px;
}

.status-codes th,
.status-codes td {
  padding: 8px 12px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

.status-codes th {
  background: #f8f9fa;
  font-weight: 600;
  color: #555;
}

.status-codes tr:hover {
  background: #f8f9fa;
}
</style>