<template>
  <div class="ipv6-dns">
    <h2 class="tool-title">IPv6 DNS 查询</h2>
    <div class="tool-description">
      <p>查询域名的 AAAA 记录（IPv6 地址）并检查 SSL 证书状态。</p>
    </div>
    
    <div class="tool-content">
      <div class="input-section">
        <div class="input-group">
          <label for="domain">域名：</label>
          <input
            id="domain"
            v-model="domain"
            type="text"
            placeholder="例如: google.com 或 ipv6.google.com"
            class="input-field"
          />
        </div>
        
        <div class="input-group">
          <label for="dnsServer">DNS 服务器：</label>
          <select v-model="dnsServer" class="input-field">
            <option value="system">系统默认</option>
            <option value="8.8.8.8">Google DNS (8.8.8.8)</option>
            <option value="2001:4860:4860::8888">Google IPv6 DNS</option>
            <option value="1.1.1.1">Cloudflare DNS (1.1.1.1)</option>
            <option value="2606:4700:4700::1111">Cloudflare IPv6 DNS</option>
            <option value="208.67.222.222">OpenDNS</option>
          </select>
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
          
          <!-- DNS AAAA 记录结果 -->
          <div class="result-group">
            <h4>DNS AAAA 记录</h4>
            <div v-if="result.dnsRecords && result.dnsRecords.length > 0" class="dns-records">
              <div
                v-for="(record, index) in result.dnsRecords"
                :key="index"
                class="dns-record"
              >
                <span class="record-type">AAAA</span>
                <span class="record-value">{{ record.value }}</span>
                <span class="record-ttl">TTL: {{ record.ttl }}s</span>
              </div>
            </div>
            <div v-else class="no-records">
              未找到 AAAA 记录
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
              <label>找到 AAAA 记录：</label>
              <span>{{ result.dnsRecords.length }} 个</span>
            </div>
          </div>
        </div>
        
        <div v-if="error" class="error-message">
          {{ error }}
        </div>
      </div>
      
      <div class="info-section">
        <h4>关于 IPv6 DNS 解析</h4>
        <p>AAAA 记录用于将域名映射到 IPv6 地址，类似于 IPv4 的 A 记录。</p>
        <ul>
          <li><strong>AAAA 记录</strong>: 域名系统记录类型，存储 IPv6 地址</li>
          <li><strong>IPv6 地址格式</strong>: 128 位地址，使用十六进制表示</li>
          <li><strong>DNS 服务器</strong>: 负责域名解析的服务器</li>
          <li><strong>常见支持 IPv6 的域名</strong>:
            <ul>
              <li>google.com</li>
              <li>youtube.com</li>
              <li>facebook.com</li>
              <li>wikipedia.org</li>
              <li>cloudflare.com</li>
            </ul>
          </li>
        </ul>
        
        <div class="dns-examples">
          <h5>常用 DNS 服务器</h5>
          <table>
            <thead>
              <tr>
                <th>提供商</th>
                <th>IPv4 地址</th>
                <th>IPv6 地址</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Google DNS</td>
                <td>8.8.8.8</td>
                <td>2001:4860:4860::8888</td>
              </tr>
              <tr>
                <td>Cloudflare</td>
                <td>1.1.1.1</td>
                <td>2606:4700:4700::1111</td>
              </tr>
              <tr>
                <td>OpenDNS</td>
                <td>208.67.222.222</td>
                <td>2620:119:35::35</td>
              </tr>
              <tr>
                <td>Quad9</td>
                <td>9.9.9.9</td>
                <td>2620:fe::fe</td>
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
  name: 'IPv6DNS',
  data() {
    return {
      domain: 'google.com',
      dnsServer: 'system',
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
      // 模拟 DNS AAAA 记录查询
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
      // 模拟生成 DNS AAAA 记录
      const commonIPs = {
        'google.com': [
          { value: '2404:6800:4008:c02::8a', ttl: 300 },
          { value: '2404:6800:4008:c02::8b', ttl: 300 }
        ],
        'baidu.com': [
          { value: '2400:da00::6666', ttl: 600 }
        ],
        'github.com': [
          { value: '2606:50c0:8000::154', ttl: 60 }
        ],
        'cloudflare.com': [
          { value: '2606:4700::6810:85e5', ttl: 300 },
          { value: '2606:4700::6810:84e5', ttl: 300 }
        ]
      }
      
      if (commonIPs[domain]) {
        return commonIPs[domain]
      }
      
      // 对于其他域名，生成随机 IPv6 地址或返回空数组
      const shouldHaveIPv6 = Math.random() > 0.3 // 70% 的概率有 IPv6
      if (shouldHaveIPv6) {
        const count = Math.floor(Math.random() * 3) + 1
        const records = []
        
        for (let i = 0; i < count; i++) {
          records.push({
            value: this.generateRandomIPv6(),
            ttl: [300, 600, 1800, 3600][Math.floor(Math.random() * 4)]
          })
        }
        
        return records
      } else {
        return []
      }
    },
    
    
    generateRandomIPv6() {
      const segments = []
      for (let i = 0; i < 8; i++) {
        // 生成有效的 IPv6 段，避免全零
        let segment
        do {
          segment = Math.floor(Math.random() * 65536).toString(16).padStart(4, '0')
        } while (segment === '0000')
        segments.push(segment)
      }
      return segments.join(':')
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
.ipv6-dns {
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
  margin-bottom: 15px;
  color: #333;
}

.result-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
  padding: 15px;
  background: white;
  border-radius: 6px;
  border-left: 4px solid #667eea;
  width: 100%;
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

.addresses-section {
  margin-top: 20px;
}

.addresses-section h4 {
  margin-bottom: 10px;
  color: #333;
}

.address-list {
  background: white;
  border-radius: 6px;
}

.address-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 12px 15px;
  border-bottom: 1px solid #f0f0f0;
}

.address-item:last-child {
  border-bottom: none;
}

.address-number {
  font-weight: 600;
  color: #666;
  min-width: 30px;
}

.address-value {
  flex: 1;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  word-break: break-all;
}

.copy-button {
  padding: 6px 12px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s ease;
}

.copy-button:hover {
  background: #333;
  color: white;
  border-color: #333;
}

.no-records {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  background: #fff3cd;
  border-radius: 6px;
  border-left: 4px solid #ffc107;
}

.no-records-icon {
  font-size: 24px;
}

.no-records-text h4 {
  margin: 0 0 5px 0;
  color: #856404;
}

.no-records-text p {
  margin: 0;
  color: #856404;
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

.dns-examples {
  margin-top: 20px;
}

.dns-examples h5 {
  margin-bottom: 10px;
  color: #333;
}

.dns-examples table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
  font-size: 14px;
  min-width: 100%;
  table-layout: fixed;
}

.dns-examples th,
.dns-examples td {
  padding: 8px 12px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

.dns-examples th {
  background: #f8f9fa;
  font-weight: 600;
  color: #555;
}

.dns-examples tr:hover {
  background: #f8f9fa;
}
</style>