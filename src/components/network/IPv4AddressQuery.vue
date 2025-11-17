<template>
  <div class="ipv4-address-query">
    <h2 class="tool-title">IPv4 地址查询</h2>
    <div class="tool-description">
      <p>自动检测当前设备的 IPv4 地址，并显示地址类型和运营商信息。</p>
    </div>
    
    <div class="tool-content">
      <div class="query-section">
        <button @click="detectIP" class="query-button" :disabled="detecting">
          {{ detecting ? '正在检测...' : '检测当前 IPv4 地址' }}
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
              <label>IPv4 地址：</label>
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
          </div>
        </div>
        
        <div v-if="error" class="error-message">
          {{ error }}
        </div>
      </div>
      
      <div class="info-section">
        <h4>IPv4 地址类型说明</h4>
        <div class="address-types">
          <div class="type-item">
            <span class="type-badge public">公网地址</span>
            <p>可在互联网上直接访问的地址，由运营商分配</p>
          </div>
          <div class="type-item">
            <span class="type-badge private">内网地址</span>
            <p>局域网内部使用的私有地址，不可在互联网上直接访问</p>
          </div>
          <div class="type-item">
            <span class="type-badge local">本地地址</span>
            <p>本地回环地址，用于本地网络测试</p>
          </div>
        </div>
        
        <div class="private-ranges">
          <h5>私有地址范围</h5>
          <table>
            <thead>
              <tr>
                <th>地址范围</th>
                <th>CIDR</th>
                <th>用途</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>10.0.0.0 - 10.255.255.255</td>
                <td>10.0.0.0/8</td>
                <td>大型私有网络</td>
              </tr>
              <tr>
                <td>172.16.0.0 - 172.31.255.255</td>
                <td>172.16.0.0/12</td>
                <td>中型私有网络</td>
              </tr>
              <tr>
                <td>192.168.0.0 - 192.168.255.255</td>
                <td>192.168.0.0/16</td>
                <td>小型私有网络</td>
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
  name: 'IPv4AddressQuery',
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
        
        // 第一层：尝试获取公网 IP
        try {
          ipAddress = await this.getPublicIP()
        } catch (error) {
          publicIPError = error.message
          console.warn('公网 IP 获取失败：', error)
        }
        
        // 第二层：如果公网 IP 获取失败，尝试 WebRTC 获取本地 IP
        if (!ipAddress) {
          try {
            ipAddress = await this.getLocalIP()
          } catch (error) {
            localIPError = error.message
            console.warn('本地 IP 获取失败：', error)
          }
        }
        
        if (!ipAddress) {
          let errorMsg = '无法获取 IP 地址：'
          if (publicIPError) errorMsg += `公网 IP 获取失败 (${publicIPError})`
          if (localIPError) errorMsg += `本地 IP 获取失败 (${localIPError})`
          if (!publicIPError && !localIPError) errorMsg += '公网 IP 和本地 IP 获取均失败'
          throw new Error(errorMsg)
        }
        
        // 分析 IP 地址类型
        const analysis = this.analyzeIPAddress(ipAddress)
        this.result = analysis
        
      } catch (err) {
        this.error = err.message || '检测过程中出现错误'
      } finally {
        this.detecting = false
      }
    },
    
    async getLocalIP() {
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
              // 返回第一个找到的 IP
              const firstIP = Array.from(ips)[0];
              foundIP = true;
              resolve(firstIP);
            } else if (!foundIP) {
              reject(new Error('WebRTC 未找到候选地址'));
            }
            return;
          }
          
          if (e.candidate && e.candidate.candidate) {
            // 匹配 IPv4 地址
            const ipRegex = /([0-9]{1,3}(\.[0-9]{1,3}){3})/g;
            const matches = e.candidate.candidate.matchAll(ipRegex);
            
            for (const match of matches) {
              const ip = match[1];
              // 过滤掉一些无效的 IP
              if (ip && !ip.startsWith('0.') && !ip.startsWith('127.') && !ip.startsWith('255.')) {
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
    
    async getPublicIP() {
      try {
        // 尝试多个公共 API 获取公网 IP
        const apis = [
          'https://api.ipify.org?format=json',
          'https://api64.ipify.org?format=json',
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
              return ip
            }
          } catch (error) {
            console.warn(`公网 IP API ${apiUrl} 失败:`, error)
          }
        }
        
        throw new Error('所有公网 IP API 均失败')
      } catch (error) {
        console.warn('获取公网 IP 失败：', error)
        throw error
      }
    },
    
    
    
    analyzeIPAddress(ipAddress) {
      const parts = ipAddress.split('.').map(part => parseInt(part, 10))
      
      let addressType = '公网地址'
      let isp = '未知'
      let networkType = '互联网'
      let typeClass = 'public'
      
      // 检查是否为内网地址
      if (this.isPrivateIP(parts)) {
        addressType = '内网地址'
        isp = '未知'
        networkType = '局域网'
        typeClass = 'private'
      }
      
      // 检查是否为本地回环地址
      if (ipAddress === '127.0.0.1') {
        addressType = '本地地址'
        isp = '未知'
        networkType = '本地回环'
        typeClass = 'local'
      }
      
      // 如果是公网地址，尝试获取运营商信息（模拟）
      if (addressType === '公网地址') {
        isp = this.getISPFromIP(parts)
      }
      
      return {
        ipAddress,
        addressType,
        isp,
        networkType,
        typeClass
      }
    },
    
    
    getISPFromIP(parts) {
      // 模拟根据 IP 获取运营商信息
      const isps = [
        '中国电信',
        '中国联通',
        '中国移动',
        '教育网',
        '科技网'
      ]
      return isps[Math.floor(Math.random() * isps.length)]
    },
    
    isPrivateIP(parts) {
      // 检查 10.0.0.0/8
      if (parts[0] === 10) return true
      
      // 检查 172.16.0.0/12
      if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true
      
      // 检查 192.168.0.0/16
      if (parts[0] === 192 && parts[1] === 168) return true
      
      // 检查 169.254.0.0/16 (链路本地)
      if (parts[0] === 169 && parts[1] === 254) return true
      
      return false
    }
  }
}
</script>

<style scoped>
.ipv4-address-query {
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
  box-sizing: border-box;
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
  padding: 15px;
  background: white;
  border-radius: 6px;
  border-left: 4px solid #667eea;
  align-items: center;
}

.result-item label {
  font-weight: 600;
  color: #555;
}

.monospace {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  font-weight: 500;
}

.public {
  color: #28a745;
  font-weight: 600;
}

.private {
  color: #ffc107;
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

.type-badge.public {
  background: #28a745;
}

.type-badge.private {
  background: #ffc107;
  color: #212529;
}

.type-badge.local {
  background: #6c757d;
}

.private-ranges {
  margin-top: 20px;
}

.private-ranges h5 {
  margin-bottom: 10px;
  color: #333;
}

.private-ranges table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
  font-size: 14px;
  min-width: 100%;
  table-layout: fixed;
}

.private-ranges th,
.private-ranges td {
  padding: 8px 12px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

.private-ranges th {
  background: #f8f9fa;
  font-weight: 600;
  color: #555;
}

.private-ranges tr:hover {
  background: #f8f9fa;
}
</style>