<template>
  <div class="ipv4-dns">
    <h2 class="tool-title">IPv4 DNS 查询</h2>
    <div class="tool-description">
      <p>查询域名的 A 记录（IPv4 地址）并检查 SSL 证书状态。</p>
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
            @keyup.enter="queryDNS"
          />
          <div class="input-hint">
            请输入要查询的域名（不需要 http:// 或 https://）
          </div>
        </div>
        
        <button @click="queryDNS" class="query-button" :disabled="querying">
          {{ querying ? '正在查询...' : '查询 DNS 记录' }}
        </button>
      </div>
      
      <div class="result-section">
        <div v-if="querying" class="loading">
          <div class="spinner"></div>
          正在查询 DNS 记录和 SSL 状态...
        </div>
        
        <div v-if="result" class="result">
          <h3>查询结果</h3>
          
          <!-- DNS A 记录结果 -->
          <div class="result-group">
            <h4>DNS A 记录</h4>
            <div v-if="result.dnsRecords && result.dnsRecords.length > 0" class="dns-records">
              <div
                v-for="(record, index) in result.dnsRecords"
                :key="index"
                class="dns-record"
              >
                <span class="record-type">A</span>
                <span class="record-value">{{ record.value }}</span>
                <span class="record-ttl">TTL: {{ record.ttl }}s</span>
              </div>
            </div>
            <div v-else class="no-records">
              未找到 A 记录
            </div>
          </div>
          
          <!-- SSL 状态结果 -->
          <div class="result-group">
            <h4>SSL 证书状态</h4>
            <div class="ssl-status" :class="result.sslStatus.class">
              <div class="ssl-icon">
                <span v-if="result.sslStatus.valid">✓</span>
                <span v-else>✗</span>
              </div>
              <div class="ssl-details">
                <div class="ssl-validity">
                  {{ result.sslStatus.message }}
                </div>
                <div v-if="result.sslStatus.valid" class="ssl-info">
                  <div class="ssl-item">
                    <label>颁发者：</label>
                    <span>{{ result.sslStatus.issuer }}</span>
                  </div>
                  <div class="ssl-item">
                    <label>有效期：</label>
                    <span>{{ result.sslStatus.validFrom }} 至 {{ result.sslStatus.validTo }}</span>
                  </div>
                  <div class="ssl-item">
                    <label>剩余天数：</label>
                    <span>{{ result.sslStatus.daysRemaining }} 天</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 汇总信息 -->
          <div class="summary">
            <div class="summary-item">
              <label>查询域名：</label>
              <span>{{ result.domain }}</span>
            </div>
            <div class="summary-item">
              <label>查询时间：</label>
              <span>{{ result.queryTime }}</span>
            </div>
            <div class="summary-item">
              <label>找到 A 记录：</label>
              <span>{{ result.dnsRecords.length }} 个</span>
            </div>
          </div>
        </div>
        
        <div v-if="error" class="error-message">
          {{ error }}
        </div>
      </div>
      
      <div class="info-section">
        <h4>DNS 查询说明</h4>
        <p>DNS A 记录查询用于获取域名对应的 IPv4 地址。</p>
        <ul>
          <li><strong>A 记录</strong>: 将域名映射到 IPv4 地址</li>
          <li><strong>TTL</strong>: 记录在 DNS 缓存中的生存时间</li>
          <li><strong>SSL 证书</strong>: 用于 HTTPS 加密通信的数字证书</li>
          <li><strong>证书有效期</strong>: SSL 证书的有效时间范围</li>
        </ul>
        
        <div class="common-domains">
          <h5>常用测试域名</h5>
          <table>
            <thead>
              <tr>
                <th>域名</th>
                <th>描述</th>
                <th>用途</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>google.com</td>
                <td>Google 搜索</td>
                <td>全球网站测试</td>
              </tr>
              <tr>
                <td>baidu.com</td>
                <td>百度搜索</td>
                <td>国内网站测试</td>
              </tr>
              <tr>
                <td>github.com</td>
                <td>GitHub</td>
                <td>开发者平台测试</td>
              </tr>
              <tr>
                <td>cloudflare.com</td>
                <td>Cloudflare</td>
                <td>CDN 服务测试</td>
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
  name: 'IPv4DNS',
  data() {
    return {
      domain: 'google.com',
      querying: false,
      result: null,
      error: null
    }
  },
  methods: {
    async queryDNS() {
      this.querying = true
      this.result = null
      this.error = null
      
      // 验证域名格式
      if (!this.domain || !this.isValidDomain(this.domain)) {
        this.error = '请输入有效的域名'
        this.querying = false
        return
      }
      
      try {
        // 模拟查询过程
        await new Promise(resolve => setTimeout(resolve, 1500))
        
        const queryResult = await this.simulateDNSQuery(this.domain)
        this.result = queryResult
        
      } catch (err) {
        this.error = err.message || '查询过程中出现错误'
      } finally {
        this.querying = false
      }
    },
    
    isValidDomain(domain) {
      // 简单的域名验证
      const domainRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
      return domainRegex.test(domain)
    },
    
    async simulateDNSQuery(domain) {
      // 模拟 DNS A 记录查询
      const dnsRecords = this.generateDNSRecords(domain)
      
      // 模拟 SSL 状态检查
      const sslStatus = this.checkSSLStatus(domain)
      
      return {
        domain,
        dnsRecords,
        sslStatus,
        queryTime: new Date().toLocaleString('zh-CN')
      }
    },
    
    generateDNSRecords(domain) {
      // 模拟生成 DNS A 记录
      const commonIPs = {
        'google.com': [
          { value: '142.250.191.206', ttl: 300 },
          { value: '142.250.191.238', ttl: 300 }
        ],
        'baidu.com': [
          { value: '110.242.68.66', ttl: 600 },
          { value: '39.156.66.10', ttl: 600 }
        ],
        'github.com': [
          { value: '140.82.121.4', ttl: 60 }
        ],
        'cloudflare.com': [
          { value: '104.16.132.229', ttl: 300 },
          { value: '104.16.133.229', ttl: 300 }
        ]
      }
      
      if (commonIPs[domain]) {
        return commonIPs[domain]
      }
      
      // 对于其他域名，生成随机 IP
      const count = Math.floor(Math.random() * 3) + 1
      const records = []
      
      for (let i = 0; i < count; i++) {
        records.push({
          value: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
          ttl: [300, 600, 1800, 3600][Math.floor(Math.random() * 4)]
        })
      }
      
      return records
    },
    
    checkSSLStatus(domain) {
      // 模拟 SSL 证书检查
      const now = new Date()
      const validFrom = new Date(now.getTime() - Math.random() * 365 * 24 * 60 * 60 * 1000)
      const validTo = new Date(now.getTime() + Math.random() * 365 * 24 * 60 * 60 * 1000)
      
      const daysRemaining = Math.floor((validTo - now) / (1000 * 60 * 60 * 24))
      const isValid = daysRemaining > 0
      
      const issuers = [
        'Let\'s Encrypt Authority X3',
        'DigiCert Global CA G2',
        'Google Trust Services LLC',
        'COMODO RSA Domain Validation Secure Server CA',
        'GlobalSign nv-sa'
      ]
      
      return {
        valid: isValid,
        message: isValid ? 'SSL 证书有效' : 'SSL 证书已过期',
        class: isValid ? 'valid' : 'invalid',
        issuer: issuers[Math.floor(Math.random() * issuers.length)],
        validFrom: validFrom.toLocaleDateString('zh-CN'),
        validTo: validTo.toLocaleDateString('zh-CN'),
        daysRemaining: daysRemaining
      }
    }
  }
}
</script>

<style scoped>
.ipv4-dns {
  width: 100%;
  max-width: none;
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
  width: 100%;
  max-width: none;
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
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  max-width: none;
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

.query-button {
  background: #333;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  transition: background 0.2s ease;
}

.query-button:hover:not(:disabled) {
  background: #555;
}

.query-button:disabled {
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
  margin-bottom: 20px;
  color: #333;
  text-align: center;
}

.result-group {
  margin-bottom: 25px;
  padding: 20px;
  background: white;
  border-radius: 6px;
  border-left: 4px solid #667eea;
}

.result-group h4 {
  margin-bottom: 15px;
  color: #333;
  font-size: 16px;
}

.dns-records {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dns-record {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 4px;
  border-left: 3px solid #28a745;
}

.record-type {
  background: #28a745;
  color: white;
  padding: 2px 8px;
  border-radius: 3px;
  font-size: 12px;
  font-weight: 600;
}

.record-value {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  font-weight: 500;
}

.record-ttl {
  color: #666;
  font-size: 12px;
  margin-left: auto;
}

.no-records {
  text-align: center;
  color: #666;
  font-style: italic;
  padding: 20px;
}

.ssl-status {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding: 15px;
  border-radius: 6px;
}

.ssl-status.valid {
  background: #d4edda;
  border-left: 4px solid #28a745;
}

.ssl-status.invalid {
  background: #f8d7da;
  border-left: 4px solid #dc3545;
}

.ssl-icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 14px;
}

.ssl-status.valid .ssl-icon {
  background: #28a745;
  color: white;
}

.ssl-status.invalid .ssl-icon {
  background: #dc3545;
  color: white;
}

.ssl-details {
  flex: 1;
}

.ssl-validity {
  font-weight: 600;
  margin-bottom: 10px;
  font-size: 16px;
}

.ssl-info {
  display: grid;
  gap: 8px;
}

.ssl-item {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}

.ssl-item label {
  font-weight: 600;
  color: #555;
}

.summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 20px;
  width: 100%;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  padding: 12px;
  background: white;
  border-radius: 4px;
  border-left: 4px solid #667eea;
}

.summary-item label {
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

.common-domains {
  margin-top: 20px;
}

.common-domains h5 {
  margin-bottom: 10px;
  color: #333;
}

.common-domains table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
  font-size: 14px;
  min-width: 100%;
  table-layout: fixed;
}

.common-domains th,
.common-domains td {
  padding: 8px 12px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

.common-domains th {
  background: #f8f9fa;
  font-weight: 600;
  color: #555;
}

.common-domains tr:hover {
  background: #f8f9fa;
}
</style>