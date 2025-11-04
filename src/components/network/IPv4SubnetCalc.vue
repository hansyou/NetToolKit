<template>
    <div class="ipv4-subnet-calc">
        <h2 class="tool-title">IPv4 网段计算器</h2>
        <div class="tool-description">
            <p>计算 IPv4 地址的子网信息，支持点分十进制和 CIDR 格式，包括网络地址、广播地址、可用主机数等。</p>
        </div>

        <div class="tool-content">
            <div class="input-section">
                <div class="input-group">
                    <label for="ipAddress">IP 地址：</label>
                    <input id="ipAddress" v-model="ipAddress" type="text" placeholder="例如: 192.168.1.1"
                        class="input-field" />
                </div>

                <div class="input-group">
                    <label for="subnetMask">子网掩码：</label>
                    <input id="subnetMask" v-model="subnetMask" type="text" placeholder="例如: 255.255.255.0 或 /24"
                        class="input-field" />
                    <div class="input-hint">
                        支持格式：255.255.255.0 或 /24
                    </div>
                </div>

                <button @click="calculateSubnet" class="calculate-button">
                    计算网段信息
                </button>
            </div>

            <div class="result-section">
                <div v-if="loading" class="loading">
                    <div class="spinner"></div>
                    正在计算...
                </div>

                <div v-if="result" class="result">
                    <h3>计算结果</h3>
                    <div class="result-grid">
                        <div class="result-item">
                            <label>网络地址：</label>
                            <span class="monospace">{{ result.networkAddress }}</span>
                        </div>
                        <div class="result-item">
                            <label>广播地址：</label>
                            <span class="monospace">{{ result.broadcastAddress }}</span>
                        </div>
                        <div class="result-item">
                            <label>可用主机数：</label>
                            <span>{{ result.usableHosts }}</span>
                        </div>
                        <div class="result-item">
                            <label>子网掩码：</label>
                            <span class="monospace">{{ result.subnetMask }}</span>
                        </div>
                        <div class="result-item">
                            <label>CIDR 表示：</label>
                            <span class="monospace">{{ result.cidrNotation }}</span>
                        </div>
                        <div class="result-item">
                            <label>IP 地址范围：</label>
                            <span class="monospace">{{ result.ipRange }}</span>
                        </div>
                        <div class="result-item">
                            <label>网络位：</label>
                            <span>{{ result.networkBits }} 位</span>
                        </div>
                        <div class="result-item">
                            <label>主机位：</label>
                            <span>{{ result.hostBits }} 位</span>
                        </div>
                        <div class="result-item full-width">
                            <label>二进制子网掩码：</label>
                            <span class="monospace">{{ result.binaryMask }}</span>
                        </div>
                    </div>
                </div>

                <div v-if="error" class="error-message">
                    {{ error }}
                </div>
            </div>
            <div class="common-subnets">
                <h5>常见子网掩码</h5>
                <table>
                    <thead>
                        <tr>
                            <th>CIDR</th>
                            <th>子网掩码</th>
                            <th>可用主机数</th>
                            <th>网络位</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>/16</td>
                            <td>255.255.0.0</td>
                            <td>65,534</td>
                            <td>16</td>
                        </tr>
                        <tr>
                            <td>/24</td>
                            <td>255.255.255.0</td>
                            <td>254</td>
                            <td>24</td>
                        </tr>
                        <tr>
                            <td>/25</td>
                            <td>255.255.255.128</td>
                            <td>126</td>
                            <td>25</td>
                        </tr>
                        <tr>
                            <td>/26</td>
                            <td>255.255.255.192</td>
                            <td>62</td>
                            <td>26</td>
                        </tr>
                        <tr>
                            <td>/27</td>
                            <td>255.255.255.224</td>
                            <td>30</td>
                            <td>27</td>
                        </tr>
                        <tr>
                            <td>/28</td>
                            <td>255.255.255.240</td>
                            <td>14</td>
                            <td>28</td>
                        </tr>
                        <tr>
                            <td>/29</td>
                            <td>255.255.255.248</td>
                            <td>6</td>
                            <td>29</td>
                        </tr>
                        <tr>
                            <td>/30</td>
                            <td>255.255.255.252</td>
                            <td>2</td>
                            <td>30</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div class="info-section">
                <h4>IPv4 网段计算说明</h4>
                <p>子网掩码用于划分 IP 地址的网络部分和主机部分。</p>
                <ul>
                    <li><strong>网络地址</strong>: 子网中的第一个地址</li>
                    <li><strong>广播地址</strong>: 子网中的最后一个地址</li>
                    <li><strong>可用主机数</strong>: 可分配给设备的 IP 地址数量</li>
                    <li><strong>CIDR 表示</strong>: 无类别域间路由表示法</li>
                    <li><strong>网络位</strong>: 用于标识网络的位数</li>
                    <li><strong>主机位</strong>: 用于标识主机的位数</li>
                </ul>


            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'IPv4SubnetCalc',
    data() {
        return {
            ipAddress: '192.168.1.1',
            subnetMask: '/24',
            loading: false,
            result: null,
            error: null
        }
    },
    methods: {
        async calculateSubnet() {
            this.loading = true
            this.result = null
            this.error = null

            try {
                // 模拟计算过程
                await new Promise(resolve => setTimeout(resolve, 500))

                const subnetInfo = this.calculateSubnetInfo(this.ipAddress, this.subnetMask)
                this.result = subnetInfo
            } catch (err) {
                this.error = err.message || '计算过程中出现错误'
            } finally {
                this.loading = false
            }
        },

        calculateSubnetInfo(ip, mask) {
            // 验证 IP 地址格式
            const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/
            if (!ipRegex.test(ip)) {
                throw new Error('IP 地址格式不正确')
            }

            // 验证 IP 地址各部分是否在有效范围内
            const ipParts = ip.split('.').map(part => parseInt(part, 10))
            if (ipParts.some(part => part < 0 || part > 255)) {
                throw new Error('IP 地址各部分必须在 0-255 范围内')
            }

            let cidr
            let subnetMask

            // 处理子网掩码输入
            if (mask.startsWith('/')) {
                // CIDR 格式
                cidr = parseInt(mask.substring(1))
                if (isNaN(cidr) || cidr < 0 || cidr > 32) {
                    throw new Error('CIDR 必须在 0-32 范围内')
                }
                subnetMask = this.cidrToSubnetMask(cidr)
            } else if (mask.includes('.')) {
                // 点分十进制格式
                const maskRegex = /^(\d{1,3}\.){3}\d{1,3}$/
                if (!maskRegex.test(mask)) {
                    throw new Error('子网掩码格式不正确')
                }

                const maskParts = mask.split('.').map(part => parseInt(part, 10))
                if (maskParts.some(part => part < 0 || part > 255)) {
                    throw new Error('子网掩码各部分必须在 0-255 范围内')
                }

                if (!this.isValidSubnetMask(maskParts)) {
                    throw new Error('无效的子网掩码')
                }

                subnetMask = mask
                cidr = this.subnetMaskToCidr(maskParts)
            } else {
                throw new Error('子网掩码格式不正确，请使用 255.255.255.0 或 /24 格式')
            }

            // 计算网络地址和广播地址
            const networkAddress = this.calculateNetworkAddress(ipParts, cidr)
            const broadcastAddress = this.calculateBroadcastAddress(ipParts, cidr)
            const usableHosts = Math.pow(2, 32 - cidr) - 2
            const firstUsable = this.incrementIP(networkAddress)
            const lastUsable = this.decrementIP(broadcastAddress)

            return {
                networkAddress: networkAddress.join('.'),
                broadcastAddress: broadcastAddress.join('.'),
                usableHosts: usableHosts >= 0 ? usableHosts : 0,
                subnetMask,
                cidrNotation: `/${cidr}`,
                ipRange: `${firstUsable.join('.')} - ${lastUsable.join('.')}`,
                networkBits: cidr,
                hostBits: 32 - cidr,
                binaryMask: this.subnetMaskToBinary(subnetMask)
            }
        },

        cidrToSubnetMask(cidr) {
            if (cidr === 0) return '0.0.0.0'
            if (cidr === 32) return '255.255.255.255'

            const mask = (0xFFFFFFFF << (32 - cidr)) >>> 0
            return [
                (mask >>> 24) & 0xFF,
                (mask >>> 16) & 0xFF,
                (mask >>> 8) & 0xFF,
                mask & 0xFF
            ].join('.')
        },

        subnetMaskToCidr(maskParts) {
            const binary = maskParts.map(part => part.toString(2).padStart(8, '0')).join('')
            return binary.split('1').length - 1
        },

        isValidSubnetMask(maskParts) {
            const binary = maskParts.map(part => part.toString(2).padStart(8, '0')).join('')
            // 检查是否连续的 1 后面跟着连续的 0
            return /^1*0*$/.test(binary)
        },

        calculateNetworkAddress(ipParts, cidr) {
            const mask = (0xFFFFFFFF << (32 - cidr)) >>> 0
            const ip = (ipParts[0] << 24) | (ipParts[1] << 16) | (ipParts[2] << 8) | ipParts[3]
            const network = (ip & mask) >>> 0

            return [
                (network >>> 24) & 0xFF,
                (network >>> 16) & 0xFF,
                (network >>> 8) & 0xFF,
                network & 0xFF
            ]
        },

        calculateBroadcastAddress(ipParts, cidr) {
            const mask = (0xFFFFFFFF << (32 - cidr)) >>> 0
            const ip = (ipParts[0] << 24) | (ipParts[1] << 16) | (ipParts[2] << 8) | ipParts[3]
            const broadcast = (ip | ~mask) >>> 0

            return [
                (broadcast >>> 24) & 0xFF,
                (broadcast >>> 16) & 0xFF,
                (broadcast >>> 8) & 0xFF,
                broadcast & 0xFF
            ]
        },

        incrementIP(ipParts) {
            const ip = [...ipParts]
            for (let i = 3; i >= 0; i--) {
                if (ip[i] < 255) {
                    ip[i]++
                    break
                } else {
                    ip[i] = 0
                }
            }
            return ip
        },

        decrementIP(ipParts) {
            const ip = [...ipParts]
            for (let i = 3; i >= 0; i--) {
                if (ip[i] > 0) {
                    ip[i]--
                    break
                } else {
                    ip[i] = 255
                }
            }
            return ip
        },

        subnetMaskToBinary(subnetMask) {
            const parts = subnetMask.split('.').map(part => parseInt(part, 10))
            return parts.map(part => part.toString(2).padStart(8, '0')).join('.')
        }
    }
}
</script>

<style scoped>
.ipv4-subnet-calc {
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

.calculate-button {
    background: #333;
    color: white;
    border: none;
    padding: 12px 24px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 16px;
    transition: background 0.2s ease;
}

.calculate-button:hover {
    background: #555;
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
    0% {
        transform: rotate(0deg);
    }

    100% {
        transform: rotate(360deg);
    }
}

.result h3 {
    margin-bottom: 15px;
    color: #333;
}

.result-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 15px;
}

.result-item {
    display: flex;
    justify-content: space-between;
    padding: 10px;
    background: white;
    border-radius: 4px;
    border-left: 4px solid #667eea;
}

.result-item.full-width {
    grid-column: 1 / -1;
}

.result-item label {
    font-weight: 600;
    color: #555;
}

.monospace {
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 12px;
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

.common-subnets {
    margin-top: 20px;
}

.common-subnets h5 {
    margin-bottom: 10px;
    color: #333;
}

.common-subnets table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 10px;
    font-size: 14px;
}

.common-subnets th,
.common-subnets td {
    padding: 8px 12px;
    text-align: left;
    border-bottom: 1px solid #ddd;
}

.common-subnets th {
    background: #f8f9fa;
    font-weight: 600;
    color: #555;
}

.common-subnets tr:hover {
    background: #f8f9fa;
}
</style>