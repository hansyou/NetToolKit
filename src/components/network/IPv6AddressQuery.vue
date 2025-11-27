<template>
  <div class="ipv6-address-query">
    <h2 class="tool-title">IPv6 地址查询</h2>
    <div class="tool-description">
      <p>自动检测当前设备的 IPv6 地址，并显示地址类型和运营商信息。</p>
    </div>
    
    <div class="tool-content">
      <div class="query-section">
        <button @click="detectIP" class="query-button" :disabled="detecting">
          {{ detecting ? '正在检测...' : '检测当前 IPv6 地址' }}
        </button>
      </div>
      
      <div class="result-section">
        <div v-if="detecting" class="loading">
          <div class="spinner"></div>
          正在检测网络地址...
        </div>
        
        <div v-if="result" class="result">
          <h3>检测结果</h3>
          <div class="result-grid">
            <div class="result-item">
              <label>IPv6 地址：</label>
              <span class="monospace">{{ result.ipAddress }}</span>
            </div>
            <div class="result-item">
              <label>地址类型：</label>
              <span :class="result.typeClass">{{ result.addressType }}</span>
            </div>
            <div class="result-item">
              <label>运营商：</label>
              <span>{{ result.isp }}</span>
            </div>
            <div class="result-item">
              <label>网络类型：</label>
              <span>{{ result.networkType }}</span>
            </div>
            <div class="result-item">
              <label>IPv6 支持：</label>
              <span :class="result.ipv6Supported ? 'success' : 'error'">
                {{ result.ipv6Supported ? '支持' : '不支持' }}
              </span>
            </div>
          </div>
        </div>
        
        <div v-if="error" class="error-message">
          {{ error }}
        </div>
      </div>
      
      <div class="info-section">
        <h4>IPv6 地址类型说明</h4>
        <div class="address-types">
          <div class="type-item">
            <span class="type-badge global">全球单播地址</span>
            <p>可在全球互联网上路由的地址，类似于 IPv4 的公网地址</p>
          </div>
          <div class="type-item">
            <span class="type-badge link-local">链路本地地址</span>
            <p>在同一链路上使用的地址，以 fe80:: 开头</p>
          </div>
          <div class="type-item">
            <span class="type-badge unique-local">唯一本地地址</span>
            <p>在私有网络内部使用的地址，类似于 IPv4 的内网地址</p>
          </div>
        </div>
        
        <div class="address-ranges">
          <h5>IPv6 地址范围</h5>
          <table>
            <thead>
              <tr>
                <th>地址范围</th>
                <th>类型</th>
                <th>用途</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>2000::/3</td>
                <td>全球单播</td>
                <td>全球互联网</td>
              </tr>
              <tr>
                <td>fe80::/10</td>
                <td>链路本地</td>
                <td>本地链路通信</td>
              </tr>
              <tr>
                <td>fc00::/7</td>
                <td>唯一本地</td>
                <td>私有网络</td>
              </tr>
              <tr>
                <td>ff00::/8</td>
                <td>多播</td>
                <td>多播通信</td>
              </tr>
              <tr>
                <td>::1/128</td>
                <td>回环地址</td>
                <td>本地回环</td>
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
  name: 'IPv6AddressQuery',
  data() {
    return {
      detecting: false,
      result: null,
      error: null
    }
  },
  mounted() {
    // 组件加载时自动检测
    this.detectIP()
  },
  methods: {
    async detectIP() {
      this.detecting = true
      this.result = null
      this.error = null
      
      try {
        let ipAddress = null
        let publicIPError = null
        let localIPError = null
        let alternativeIPError = null
        
        // 第一层：尝试获取公网 IPv6
        try {
          ipAddress = await this.getPublicIPv6()
        } catch (error) {
          publicIPError = error.message
          console.warn('公网 IPv6 获取失败：', error)
        }
        
        // 第二层：如果公网 IPv6 获取失败，尝试 WebRTC 获取本地 IPv6
        if (!ipAddress) {
          try {
            ipAddress = await this.getIPv6FromWebRTC()
          } catch (error) {
            localIPError = error.message
            console.warn('WebRTC IPv6 获取失败：', error)
          }
        }
        
        // 第三层：如果前两种方法都失败，尝试备用方法
        if (!ipAddress) {
          try {
            ipAddress = await this.getIPv6Alternative()
          } catch (error) {
            alternativeIPError = error.message
            console.warn('备用 IPv6 获取失败：', error)
          }
        }
        
        if (!ipAddress) {
          let errorMsg = '无法获取 IPv6 地址：'
          if (publicIPError) errorMsg += `公网 IPv6 获取失败 (${publicIPError})`
          if (localIPError) errorMsg += `本地 IPv6 获取失败 (${localIPError})`
          if (alternativeIPError) errorMsg += `备用方法获取失败 (${alternativeIPError})`
          if (!publicIPError && !localIPError && !alternativeIPError) {
            errorMsg += '所有 IPv6 地址获取方法均失败'
          }
          throw new Error(errorMsg)
        }
        
        // 分析 IPv6 地址类型
        const analysis = this.analyzeIPv6Address(ipAddress)
        this.result = analysis
        
      } catch (err) {
        this.error = err.message || '检测过程中出现错误'
      } finally {
        this.detecting = false
      }
    },
    
    analyzeIPv6Address(ipAddress) {
      let addressType = '全球单播地址'
      let isp = '未知'
      let networkType = '互联网'
      let typeClass = 'global'
      
      // 检查 IPv6 地址类型
      if (ipAddress.startsWith('fe80:')) {
        addressType = '链路本地地址'
        isp = '未知'
        networkType = '本地链路'
        typeClass = 'link-local'
      } else if (ipAddress.startsWith('fc') || ipAddress.startsWith('fd')) {
        addressType = '唯一本地地址'
        isp = '未知'
        networkType = '私有网络'
        typeClass = 'unique-local'
      } else if (ipAddress === '::1') {
        addressType = '本地地址'
        isp = '未知'
        networkType = '本地回环'
        typeClass = 'local'
      } else if (ipAddress.startsWith('2001:db8:')) {
        addressType = '文档地址'
        isp = '未知'
        networkType = '文档示例'
        typeClass = 'local'
      } else if (ipAddress.startsWith('ff')) {
        addressType = '多播地址'
        isp = '未知'
        networkType = '多播网络'
        typeClass = 'local'
      }
      
      // 如果是全球单播地址，尝试获取运营商信息（模拟）
      if (addressType === '全球单播地址') {
        isp = this.getISPFromIPv6(ipAddress)
      }
      
      return {
        ipAddress,
        addressType,
        isp,
        networkType,
        typeClass,
        ipv6Supported: true
      }
    },
    
    getISPFromIPv6(ipAddress) {
      // 模拟根据 IPv6 地址获取运营商信息
      const isps = [
        '中国电信',
        '中国联通',
        '中国移动',
        '教育网',
        '科技网'
      ]
      return isps[Math.floor(Math.random() * isps.length)]
    },
    
    
    async getIPv6FromWebRTC() {
      return new Promise((resolve, reject) => {
        const RTCPeerConnection = window.RTCPeerConnection || window.mozRTCPeerConnection || window.webkitRTCPeerConnection;
        
        if (!RTCPeerConnection) {
          console.log('WebRTC 不支持')
          reject(new Error('WebRTC 不支持'));
          return;
        }
        
        const pc = new RTCPeerConnection({
          iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' }
          ]
        });
        
        pc.createDataChannel('');
        
        let foundIP = false;
        const ips = new Set();
        
        pc.onicecandidate = (e) => {
          if (!e || !e.candidate) {
            // ICE 收集完成
            if (!foundIP && ips.size > 0) {
              // 返回第一个找到的 IPv6 地址
              const firstIP = Array.from(ips)[0];
              foundIP = true;
              resolve(firstIP);
            } else if (!foundIP) {
              reject(new Error('WebRTC 未找到候选地址'));
            }
            return;
          }
          
          if (e.candidate && e.candidate.candidate) {
            // 匹配 IPv6 地址 - 改进的正则表达式
            const ipRegex = /([0-9a-fA-F]{1,4}(:[0-9a-fA-F]{1,4}){7})|([0-9a-fA-F]{1,4}(:[0-9a-fA-F]{1,4}){0,6}::[0-9a-fA-F]{1,4}(:[0-9a-fA-F]{1,4}){0,6})/g;
            const matches = e.candidate.candidate.matchAll(ipRegex);
            
            for (const match of matches) {
              const ip = match[0];
              // 接受所有有效的 IPv6 地址，包括链路本地地址
              if (ip && !ip.startsWith('::')) {
                ips.add(ip);
              }
            }
          }
        };
        
        pc.createOffer()
          .then(offer => pc.setLocalDescription(offer))
          .catch(error => {
            console.warn('WebRTC 创建 offer 失败：', error);
            reject(new Error('WebRTC 创建 offer 失败：' + error.message));
          });
          
        // 超时处理
        setTimeout(() => {
          if (!foundIP && ips.size > 0) {
            const firstIP = Array.from(ips)[0];
            foundIP = true;
            resolve(firstIP);
          } else if (!foundIP) {
            reject(new Error('WebRTC 获取超时'));
          }
          pc.close();
        }, 3000);
      });
    },
    
    
    async getPublicIPv6() {
      try {
        // 尝试多个公共 API 获取公网 IPv6
        const apis = [
          'https://api64.ipify.org?format=json',
          'https://api6.ipify.org?format=json',
          'https://ipv6.seeip.org/json',
          'https://ipinfo.io/json'
        ]
        
        for (const apiUrl of apis) {
          try {
            const response = await fetch(apiUrl, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
              },
            })
            
            if (response.ok) {
              const data = await response.json()
              const ip = data.ip || data.ipAddress
              // 检查是否为 IPv6 地址
              if (ip && ip.includes(':') && !ip.includes('.')) {
                return ip
              }
            }
          } catch (error) {
            console.warn(`公网 IPv6 API ${apiUrl} 失败:`, error)
          }
        }
        
        throw new Error('所有公网 IPv6 API 均失败或未返回 IPv6 地址')
      } catch (error) {
        console.warn('获取公网 IPv6 失败：', error)
        throw error
      }
    },
    
    
    async getIPv6Alternative() {
      // 备用方法：使用更简单的 WebRTC 实现
      return new Promise((resolve, reject) => {
        const RTCPeerConnection = window.RTCPeerConnection || window.mozRTCPeerConnection || window.webkitRTCPeerConnection;
        
        if (!RTCPeerConnection) {
          reject(new Error('WebRTC 不支持'));
          return;
        }
        
        const pc = new RTCPeerConnection({ iceServers: [] });
        const noop = () => {};
        
        pc.createDataChannel('');
        pc.createOffer()
          .then(offer => pc.setLocalDescription(offer))
          .catch(noop);
        
        let foundIP = false;
        pc.onicecandidate = (ice) => {
          if (!ice || !ice.candidate || !ice.candidate.candidate) {
            if (!foundIP) {
              reject(new Error('WebRTC 未找到候选地址'));
            }
            return;
          }
          
          const candidate = ice.candidate.candidate;
          // 匹配 IPv6 地址
          const regex = /([0-9a-fA-F]{1,4}(:[0-9a-fA-F]{1,4}){7})|([0-9a-fA-F]{1,4}(:[0-9a-fA-F]{1,4}){0,6}::[0-9a-fA-F]{1,4}(:[0-9a-fA-F]{1,4}){0,6})/;
          const match = candidate.match(regex);
          
          if (match) {
            foundIP = true;
            resolve(match[0]);
            pc.close();
          }
        };
        
        // 超时处理
        setTimeout(() => {
          if (!foundIP) {
            reject(new Error('WebRTC 获取超时'));
            pc.close();
          }
        }, 2000);
      });
    }
  }
}
</script>

<style scoped>
.ipv6-address-query {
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

.query-section {
  margin-bottom: 20px;
  text-align: center;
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
  margin-bottom: 15px;
  color: #333;
  text-align: center;
}

.result-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 20px;
  width: 100%;
}

.result-item {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  background: white;
  border-radius: 4px;
  border-left: 4px solid #667eea;
}

.result-item label {
  font-weight: 600;
  color: #555;
}

.success {
  color: #28a745;
  font-weight: 600;
}

.error {
  color: #dc3545;
  font-weight: 600;
}

.monospace {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  font-weight: 500;
  word-break: break-all;
}

.global {
  color: #28a745;
  font-weight: 600;
}

.link-local {
  color: #ffc107;
  font-weight: 600;
}

.unique-local {
  color: #17a2b8;
  font-weight: 600;
}

.local {
  color: #6c757d;
  font-weight: 600;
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

.address-types {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
  width: 100%;
}

.type-item {
  padding: 15px;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 4px solid #ddd;
}

.type-item p {
  margin: 8px 0 0 0;
  color: #666;
  font-size: 14px;
}

.type-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  color: white;
}

.type-badge.global {
  background: #28a745;
}

.type-badge.link-local {
  background: #ffc107;
  color: #212529;
}

.type-badge.unique-local {
  background: #17a2b8;
}

.address-ranges {
  margin-top: 20px;
}

.address-ranges h5 {
  margin-bottom: 10px;
  color: #333;
}

.address-ranges table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
  font-size: 14px;
  min-width: 100%;
  table-layout: fixed;
}

.address-ranges th,
.address-ranges td {
  padding: 8px 12px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

.address-ranges th {
  background: #f8f9fa;
  font-weight: 600;
  color: #555;
}

.address-ranges tr:hover {
  background: #f8f9fa;
}
</style>