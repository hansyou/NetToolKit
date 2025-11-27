<template>
  <div class="word-to-pdf-converter">
    <h2 class="tool-title">Word 批量转 PDF</h2>
    <div class="tool-description">
      <p>批量将 Word 文档转换为 PDF 格式，支持多文件同时处理。</p>
    </div>
    
    <div class="converter-container">
      <!-- 文件上传区域 -->
      <div class="upload-section">
        <div class="upload-header">
          <h3>选择 Word 文件</h3>
          <div class="upload-info">
            <span class="file-count">已选择 {{ selectedFiles.length }} 个文件</span>
            <button 
              @click="clearFiles" 
              class="action-button danger"
              :disabled="selectedFiles.length === 0"
            >
              清空列表
            </button>
          </div>
        </div>
        
        <div class="upload-area" @click="triggerFileInput">
          <div class="upload-content">
            <div class="upload-icon">📄</div>
            <p class="upload-text">点击选择 Word 文件或拖拽文件到此处</p>
            <p class="upload-hint">支持 .doc, .docx 格式，最多 10 个文件</p>
          </div>
          <input
            ref="fileInput"
            type="file"
            multiple
            accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            @change="handleFileSelect"
            class="file-input"
          />
        </div>
        
        <!-- 文件列表 -->
        <div v-if="selectedFiles.length > 0" class="file-list">
          <div class="file-list-header">
            <span>文件名</span>
            <span>大小</span>
            <span>状态</span>
          </div>
          <div
            v-for="(file, index) in selectedFiles"
            :key="index"
            class="file-item"
            :class="{ 'processing': file.status === 'processing', 'completed': file.status === 'completed', 'error': file.status === 'error' }"
          >
            <span class="file-name">{{ file.name }}</span>
            <span class="file-size">{{ formatFileSize(file.size) }}</span>
            <span class="file-status">
              <span v-if="file.status === 'pending'">等待转换</span>
              <span v-if="file.status === 'processing'">转换中...</span>
              <span v-if="file.status === 'completed'">✅ 完成</span>
              <span v-if="file.status === 'error'">❌ 失败</span>
            </span>
          </div>
        </div>
      </div>
      
      <!-- 转换控制区域 -->
      <div class="control-section">
        <div class="control-header">
          <h3>转换设置</h3>
        </div>
        
        <div class="control-options">
          <div class="option-group">
            <label class="option-label">
              <input
                type="checkbox"
                v-model="convertOptions.keepLayout"
                class="option-checkbox"
              />
              保持原始布局
            </label>
            <label class="option-label">
              <input
                type="checkbox"
                v-model="convertOptions.highQuality"
                class="option-checkbox"
              />
              高质量转换
            </label>
          </div>
          
          <div class="action-buttons">
            <button
              @click="startConversion"
              :disabled="selectedFiles.length === 0 || isConverting"
              class="action-button primary large"
            >
              {{ isConverting ? '转换中...' : '开始批量转换' }}
            </button>
            <button
              @click="downloadAll"
              :disabled="!hasCompletedFiles"
              class="action-button success large"
            >
              下载全部 PDF
            </button>
          </div>
        </div>
        
        <!-- 进度条 -->
        <div v-if="isConverting" class="progress-section">
          <div class="progress-info">
            <span>转换进度：{{ completedCount }} / {{ selectedFiles.length }}</span>
            <span>{{ progressPercentage }}%</span>
          </div>
          <div class="progress-bar">
            <div
              class="progress-fill"
              :style="{ width: progressPercentage + '%' }"
            ></div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 信息说明区域 -->
    <div class="info-section">
      <h4>使用说明</h4>
      <div class="info-grid">
        <div class="info-item">
          <h5>支持格式</h5>
          <p>支持 .doc 和 .docx 格式的 Word 文档转换</p>
        </div>
        <div class="info-item">
          <h5>批量处理</h5>
          <p>可同时选择多个文件进行批量转换，提高工作效率</p>
        </div>
        <div class="info-item">
          <h5>保持质量</h5>
          <p>转换过程中尽量保持原始文档的格式和布局</p>
        </div>
        <div class="info-item">
          <h5>安全可靠</h5>
          <p>文件处理在本地进行，确保数据安全</p>
        </div>
      </div>
      
      <div class="limitations">
        <h5>重要说明</h5>
        <ul>
          <li><strong>当前为演示版本</strong>：由于浏览器安全限制，纯前端无法直接转换 Word 文档到 PDF</li>
          <li><strong>实际实现</strong>：需要后端服务支持，使用如 LibreOffice、Aspose.Words 等工具</li>
          <li><strong>文件大小</strong>：建议单个文件不超过 10MB</li>
          <li><strong>格式支持</strong>：支持 .doc 和 .docx 格式</li>
          <li><strong>转换质量</strong>：复杂的文档格式和布局可能无法完美转换</li>
        </ul>
        
        <div class="implementation-note">
          <h6>如何实现真正的 Word 转 PDF 功能？</h6>
          <p>需要部署后端服务，可以使用以下方案：</p>
          <ul>
            <li>Node.js + LibreOffice（免费）</li>
            <li>Python + python-docx + reportlab</li>
            <li>.NET + Aspose.Words（商业）</li>
            <li>Java + Apache POI + iText</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'WordToPdfConverter',
  data() {
    return {
      selectedFiles: [],
      isConverting: false,
      convertOptions: {
        keepLayout: true,
        highQuality: true
      }
    }
  },
  computed: {
    completedCount() {
      return this.selectedFiles.filter(file => file.status === 'completed').length
    },
    progressPercentage() {
      if (this.selectedFiles.length === 0) return 0
      return Math.round((this.completedCount / this.selectedFiles.length) * 100)
    },
    hasCompletedFiles() {
      return this.selectedFiles.some(file => file.status === 'completed')
    }
  },
  methods: {
    triggerFileInput() {
      this.$refs.fileInput.click()
    },
    
    handleFileSelect(event) {
      const files = Array.from(event.target.files)
      if (files.length === 0) return
      
      // 限制文件数量
      if (this.selectedFiles.length + files.length > 10) {
        alert('最多只能选择 10 个文件')
        return
      }
      
      // 验证文件类型
      const validFiles = files.filter(file => {
        const isValidType = file.name.toLowerCase().endsWith('.doc') || 
                           file.name.toLowerCase().endsWith('.docx')
        if (!isValidType) {
          alert(`文件 "${file.name}" 不是有效的 Word 文档格式`)
          return false
        }
        return true
      })
      
      // 添加到文件列表
      validFiles.forEach(file => {
        this.selectedFiles.push({
          file: file,
          name: file.name,
          size: file.size,
          status: 'pending'
        })
      })
      
      // 清空文件输入
      event.target.value = ''
    },
    
    clearFiles() {
      this.selectedFiles = []
      this.isConverting = false
    },
    
    formatFileSize(bytes) {
      if (bytes === 0) return '0 B'
      const k = 1024
      const sizes = ['B', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    },
    
    async startConversion() {
      if (this.selectedFiles.length === 0) return
      
      this.isConverting = true
      
      for (let i = 0; i < this.selectedFiles.length; i++) {
        const fileItem = this.selectedFiles[i]
        fileItem.status = 'processing'
        
        try {
          // 模拟转换过程（实际项目中需要调用转换API）
          await this.simulateConversion(fileItem)
          fileItem.status = 'completed'
        } catch (error) {
          console.error('转换失败:', error)
          fileItem.status = 'error'
        }
        
        // 添加延迟以模拟真实转换过程
        await new Promise(resolve => setTimeout(resolve, 1000))
      }
      
      this.isConverting = false
    },
    
    async simulateConversion(fileItem) {
      // 在实际项目中，这里应该调用 Word 转 PDF 的 API
      // 由于浏览器限制，纯前端无法直接转换 Word 到 PDF
      // 这里模拟转换过程，并生成一个更真实的 PDF 文件
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          // 模拟 90% 的成功率
          if (Math.random() > 0.1) {
            // 生成模拟的 PDF 内容
            const pdfContent = this.generateMockPdfContent(fileItem)
            fileItem.pdfContent = pdfContent
            resolve()
          } else {
            reject(new Error('转换失败，请重试'))
          }
        }, 2000)
      })
    },
    
    downloadAll() {
      const completedFiles = this.selectedFiles.filter(file => file.status === 'completed')
      
      if (completedFiles.length === 0) {
        alert('没有可下载的文件')
        return
      }
      
      // 模拟下载过程
      completedFiles.forEach(fileItem => {
        this.downloadFile(fileItem)
      })
      
      alert(`已开始下载 ${completedFiles.length} 个 PDF 文件`)
    },
    
    downloadFile(fileItem) {
      // 在实际项目中，这里应该下载真实的 PDF 文件
      // 这里创建一个更真实的模拟 PDF 文件
      const pdfContent = fileItem.pdfContent || this.generateMockPdfContent(fileItem)
      const blob = new Blob([pdfContent], {
        type: 'application/pdf'
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fileItem.name.replace(/\.(doc|docx)$/i, '.pdf')
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    },

    generateMockPdfContent(fileItem) {
      // 生成一个更真实的 PDF 文件内容（模拟）
      // 这是一个简化的 PDF 结构，实际项目中应该使用专业的 PDF 生成库
      const fileName = fileItem.name.replace(/\.(doc|docx)$/i, '')
      const fileSize = this.formatFileSize(fileItem.size)
      const timestamp = new Date().toLocaleString('zh-CN')
      
      return `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Resources <<
/Font <<
/F1 4 0 R
>>
>>
/Contents 5 0 R
>>
endobj

4 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj

5 0 obj
<<
/Length 200
>>
stream
BT
/F1 12 Tf
72 720 Td
(Word 转 PDF 转换结果) Tj
0 -24 Td
(文件名：${fileName}) Tj
0 -24 Td
(原始大小：${fileSize}) Tj
0 -24 Td
(转换时间：${timestamp}) Tj
0 -24 Td
(说明：这是一个模拟的 PDF 文件) Tj
0 -24 Td
(实际项目中需要后端服务支持) Tj
0 -24 Td
(才能实现真正的 Word 到 PDF 转换) Tj
ET
endstream
endobj

xref
0 6
0000000000 65535 f
0000000009 00000 n
0000000058 00000 n
0000000115 00000 n
0000000254 00000 n
0000000346 00000 n
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
600
%%EOF`
    }
  }
}
</script>

<style scoped>
.word-to-pdf-converter {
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

.converter-container {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 20px;
  margin-bottom: 30px;
  width: 100%;
}

.upload-section,
.control-section {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.upload-header,
.control-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.upload-header h3,
.control-header h3 {
  margin: 0;
  color: #333;
  font-size: 16px;
}

.upload-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.file-count {
  font-size: 14px;
  color: #666;
}

.upload-area {
  padding: 40px 20px;
  border: 2px dashed #ddd;
  border-radius: 8px;
  margin: 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fafafa;
}

.upload-area:hover {
  border-color: #667eea;
  background: #f0f4ff;
}

.upload-content {
  pointer-events: none;
}

.upload-icon {
  font-size: 48px;
  margin-bottom: 15px;
}

.upload-text {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
  font-weight: 500;
}

.upload-hint {
  font-size: 14px;
  color: #666;
}

.file-input {
  display: none;
}

.file-list {
  margin: 0 20px 20px;
}

.file-list-header {
  display: grid;
  grid-template-columns: 1fr 100px 100px;
  gap: 10px;
  padding: 10px 15px;
  background: #f8f9fa;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.file-item {
  display: grid;
  grid-template-columns: 1fr 100px 100px;
  gap: 10px;
  padding: 12px 15px;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  margin-bottom: 8px;
  align-items: center;
  transition: all 0.2s ease;
}

.file-item:hover {
  background: #f8f9fa;
}

.file-item.processing {
  border-left: 4px solid #667eea;
  background: #f0f4ff;
}

.file-item.completed {
  border-left: 4px solid #28a745;
  background: #f0fff4;
}

.file-item.error {
  border-left: 4px solid #dc3545;
  background: #fff0f0;
}

.file-name {
  font-size: 14px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  font-size: 13px;
  color: #666;
  text-align: right;
}

.file-status {
  font-size: 13px;
  text-align: right;
}

.control-options {
  padding: 20px;
}

.option-group {
  margin-bottom: 20px;
}

.option-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  color: #333;
  cursor: pointer;
}

.option-checkbox {
  width: 16px;
  height: 16px;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.action-button {
  padding: 12px 16px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
  text-align: center;
}

.action-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.action-button.primary {
  background: #333;
  color: white;
  border-color: #333;
}

.action-button.primary:hover:not(:disabled) {
  background: #555;
}

.action-button.success {
  background: #28a745;
  color: white;
  border-color: #28a745;
}

.action-button.success:hover:not(:disabled) {
  background: #218838;
}

.action-button.danger {
  background: #666;
  color: white;
  border-color: #666;
}

.action-button.danger:hover:not(:disabled) {
  background: #888;
}

.action-button.large {
  padding: 15px;
  font-size: 16px;
  font-weight: 500;
}

.progress-section {
  padding: 20px;
  border-top: 1px solid #e9ecef;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 14px;
  color: #333;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #667eea;
  transition: width 0.3s ease;
  border-radius: 4px;
}

.info-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.info-section h4 {
  margin-bottom: 20px;
  color: #333;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
  width: 100%;
}

.info-item {
  padding: 15px;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 4px solid #667eea;
}

.info-item h5 {
  margin: 0 0 8px 0;
  color: #333;
  font-size: 14px;
}

.info-item p {
  margin: 0;
  color: #666;
  font-size: 13px;
  line-height: 1.4;
}

.limitations h5 {
  margin-bottom: 15px;
  color: #333;
}

.limitations ul {
  margin: 0;
  padding-left: 20px;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}

.limitations li {
  margin-bottom: 8px;
}

.implementation-note {
  margin-top: 20px;
  padding: 15px;
  background: #e7f3ff;
  border-radius: 6px;
  border-left: 4px solid #1890ff;
}

.implementation-note h6 {
  margin: 0 0 10px 0;
  color: #1890ff;
  font-size: 14px;
  font-weight: 600;
}

.implementation-note p {
  margin: 0 0 10px 0;
  color: #333;
  font-size: 13px;
}

.implementation-note ul {
  margin: 0;
  padding-left: 20px;
  color: #666;
  font-size: 13px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .converter-container {
    grid-template-columns: 1fr;
  }
  
  .upload-header,
  .control-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
  
  .upload-info {
    width: 100%;
    justify-content: space-between;
  }
  
  .file-list-header,
  .file-item {
    grid-template-columns: 1fr 80px 80px;
  }
  
  .action-buttons {
    flex-direction: row;
    flex-wrap: wrap;
  }
  
  .action-button.large {
    flex: 1;
    min-width: 150px;
  }
}

@media (max-width: 480px) {
  .converter-container {
    gap: 15px;
  }
  
  .upload-area {
    padding: 30px 15px;
    margin: 15px;
  }
  
  .upload-icon {
    font-size: 36px;
  }
  
  .file-list {
    margin: 0 15px 15px;
  }
  
  .file-list-header,
  .file-item {
    grid-template-columns: 1fr 70px 70px;
    gap: 8px;
    padding: 8px 12px;
  }
  
  .control-options {
    padding: 15px;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
