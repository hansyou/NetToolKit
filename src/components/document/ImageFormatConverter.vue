<template>
  <div class="image-format-converter">
    <h2 class="tool-title">图片格式转换</h2>
    <div class="tool-description">
      <p>批量转换图片格式，支持 PNG、JPG、WebP 等格式互转。</p>
    </div>
    
    <div class="converter-container">
      <!-- 文件上传区域 -->
      <div class="upload-section">
        <div class="upload-header">
          <h3>选择图片文件</h3>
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
            <div class="upload-icon">🖼️</div>
            <p class="upload-text">点击选择图片或拖拽文件到此处</p>
            <p class="upload-hint">支持 PNG、JPG、JPEG、WebP 格式，最多 10 个文件</p>
          </div>
          <input
            ref="fileInput"
            type="file"
            multiple
            accept=".png,.jpg,.jpeg,.webp,image/*"
            @change="handleFileSelect"
            class="file-input"
          />
        </div>
        
        <!-- 文件列表 -->
        <div v-if="selectedFiles.length > 0" class="file-list">
          <div class="file-list-header">
            <span>文件名</span>
            <span>大小</span>
            <span>格式</span>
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
            <span class="file-format">{{ getFileFormat(file.name) }}</span>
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
          <div class="format-selection">
            <label class="option-label">目标格式：</label>
            <select v-model="targetFormat" class="format-select">
              <option value="png">PNG</option>
              <option value="jpg">JPG</option>
              <option value="webp">WebP</option>
            </select>
          </div>
          
          <div class="quality-settings" v-if="targetFormat === 'jpg' || targetFormat === 'webp'">
            <label class="option-label">图片质量：</label>
            <input
              type="range"
              v-model="quality"
              min="50"
              max="100"
              class="quality-slider"
            />
            <span class="quality-value">{{ quality }}%</span>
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
              下载全部图片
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
          <p>支持 PNG、JPG、JPEG、WebP 格式互转</p>
        </div>
        <div class="info-item">
          <h5>批量处理</h5>
          <p>可同时选择多个文件进行批量转换</p>
        </div>
        <div class="info-item">
          <h5>质量控制</h5>
          <p>JPG 和 WebP 格式支持质量调节</p>
        </div>
        <div class="info-item">
          <h5>完全前端</h5>
          <p>图片转换在浏览器中完成，无需后端</p>
        </div>
      </div>
      
      <div class="format-info">
        <h5>格式说明</h5>
        <ul>
          <li><strong>PNG</strong>：无损压缩，支持透明背景</li>
          <li><strong>JPG</strong>：有损压缩，适合照片</li>
          <li><strong>WebP</strong>：现代格式，体积更小</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ImageFormatConverter',
  data() {
    return {
      selectedFiles: [],
      isConverting: false,
      targetFormat: 'png',
      quality: 85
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
        const isValidType = /\.(png|jpg|jpeg|webp)$/i.test(file.name)
        if (!isValidType) {
          alert(`文件 "${file.name}" 不是支持的图片格式`)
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
          status: 'pending',
          convertedBlob: null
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
    
    getFileFormat(filename) {
      const ext = filename.split('.').pop().toLowerCase()
      return ext.toUpperCase()
    },
    
    async startConversion() {
      if (this.selectedFiles.length === 0) return
      
      this.isConverting = true
      
      for (let i = 0; i < this.selectedFiles.length; i++) {
        const fileItem = this.selectedFiles[i]
        fileItem.status = 'processing'
        
        try {
          await this.convertImage(fileItem)
          fileItem.status = 'completed'
        } catch (error) {
          console.error('转换失败:', error)
          fileItem.status = 'error'
        }
        
        // 添加延迟以模拟真实转换过程
        await new Promise(resolve => setTimeout(resolve, 500))
      }
      
      this.isConverting = false
    },
    
    async convertImage(fileItem) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        
        reader.onload = (e) => {
          const img = new Image()
          img.onload = () => {
            const canvas = document.createElement('canvas')
            canvas.width = img.width
            canvas.height = img.height
            
            const ctx = canvas.getContext('2d')
            ctx.drawImage(img, 0, 0)
            
            // 根据目标格式和质量设置进行转换
            let mimeType
            let quality = this.quality / 100
            
            switch (this.targetFormat) {
              case 'png':
                mimeType = 'image/png'
                quality = undefined // PNG 不支持质量参数
                break
              case 'jpg':
                mimeType = 'image/jpeg'
                break
              case 'webp':
                mimeType = 'image/webp'
                break
            }
            
            canvas.toBlob((blob) => {
              if (blob) {
                fileItem.convertedBlob = blob
                resolve()
              } else {
                reject(new Error('转换失败'))
              }
            }, mimeType, quality)
          }
          
          img.onerror = () => reject(new Error('图片加载失败'))
          img.src = e.target.result
        }
        
        reader.onerror = () => reject(new Error('文件读取失败'))
        reader.readAsDataURL(fileItem.file)
      })
    },
    
    downloadAll() {
      const completedFiles = this.selectedFiles.filter(file => file.status === 'completed')
      
      if (completedFiles.length === 0) {
        alert('没有可下载的文件')
        return
      }
      
      // 下载所有完成的文件
      completedFiles.forEach(fileItem => {
        this.downloadFile(fileItem)
      })
      
      alert(`已开始下载 ${completedFiles.length} 个图片文件`)
    },
    
    downloadFile(fileItem) {
      const blob = fileItem.convertedBlob
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fileItem.name.replace(/\.[^/.]+$/, '') + '.' + this.targetFormat
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }
}
</script>
<style scoped>
.image-format-converter {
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
  grid-template-columns: 1fr 80px 60px 80px;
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
  grid-template-columns: 1fr 80px 60px 80px;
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

.file-format {
  font-size: 13px;
  color: #666;
  text-align: center;
  font-weight: 500;
}

.file-status {
  font-size: 13px;
  text-align: right;
}

.control-options {
  padding: 20px;
}

.format-selection {
  margin-bottom: 20px;
}

.option-label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.format-select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  background: white;
}

.quality-settings {
  margin-bottom: 20px;
}

.quality-slider {
  width: 100%;
  margin: 8px 0;
}

.quality-value {
  font-size: 14px;
  color: #666;
  margin-left: 10px;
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

.format-info h5 {
  margin-bottom: 15px;
  color: #333;
}

.format-info ul {
  margin: 0;
  padding-left: 20px;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}

.format-info li {
  margin-bottom: 8px;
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
    grid-template-columns: 1fr 70px 50px 70px;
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
    grid-template-columns: 1fr 60px 40px 60px;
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