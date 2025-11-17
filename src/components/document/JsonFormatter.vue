<template>
  <div class="json-formatter">
    <h2 class="tool-title">JSON 格式化工具</h2>
    <div class="tool-description">
      <p>格式化、验证和压缩 JSON 数据，支持语法高亮。</p>
    </div>
    
    <div class="tool-content">
      <div class="input-section">
        <div class="input-header">
          <h3>输入 JSON</h3>
          <div class="input-actions">
            <button @click="formatJson" class="action-button primary">
              格式化
            </button>
            <button @click="minifyJson" class="action-button">
              压缩
            </button>
            <button @click="validateJson" class="action-button">
              验证
            </button>
            <button @click="clearInput" class="action-button danger">
              清空
            </button>
          </div>
        </div>
        <textarea
          v-model="inputJson"
          class="json-textarea"
          placeholder='在此输入JSON数据，例如: {"name": "John", "age": 30}'
          :class="{ 'error': hasError }"
        ></textarea>
        <div v-if="hasError" class="error-message">
          {{ errorMessage }}
        </div>
      </div>
      
      <div class="output-section">
        <div class="output-header">
          <h3>格式化结果</h3>
          <div class="output-actions">
            <button @click="copyOutput" class="action-button primary">
              复制结果
            </button>
            <button @click="downloadJson" class="action-button">
              下载 JSON
            </button>
          </div>
        </div>
        <pre 
          class="json-output"
          v-html="formattedJson"
        ></pre>
      </div>
    </div>
    
    <div class="info-section">
      <h4>JSON 格式化说明</h4>
      <div class="info-grid">
        <div class="info-item">
          <h5>格式化</h5>
          <p>将压缩的 JSON 数据转换为易读的格式，添加缩进和换行。</p>
        </div>
        <div class="info-item">
          <h5>压缩</h5>
          <p>移除所有不必要的空格和换行，减小文件大小。</p>
        </div>
        <div class="info-item">
          <h5>验证</h5>
          <p>检查 JSON 语法是否正确，确保数据格式有效。</p>
        </div>
        <div class="info-item">
          <h5>语法高亮</h5>
          <p>使用颜色区分 JSON 的不同部分，提高可读性。</p>
        </div>
      </div>
      
      <div class="json-examples">
        <h5>JSON 示例</h5>
        <div class="example-tabs">
          <button 
            v-for="example in examples" 
            :key="example.name"
            @click="loadExample(example)"
            class="example-tab"
          >
            {{ example.name }}
          </button>
        </div>
        <pre class="example-code">{{ currentExample.code }}</pre>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'JsonFormatter',
  data() {
    return {
      inputJson: '{"name": "John", "age": 30, "hobbies": ["reading", "coding"]}',
      formattedJson: '',
      hasError: false,
      errorMessage: '',
      currentExample: {},
      examples: [
        {
          name: '简单对象',
          code: `{
  "name": "张三",
  "age": 25,
  "isStudent": false
}`
        },
        {
          name: '嵌套对象',
          code: `{
  "user": {
    "profile": {
      "firstName": "李",
      "lastName": "四"
    },
    "settings": {
      "theme": "dark",
      "notifications": true
    }
  }
}`
        },
        {
          name: '数组数据',
          code: `{
  "products": [
    {
      "id": 1,
      "name": "笔记本电脑",
      "price": 5999.99
    },
    {
      "id": 2,
      "name": "鼠标",
      "price": 99.99
    }
  ]
}`
        },
        {
          name: '复杂结构',
          code: `{
  "status": "success",
  "data": {
    "users": [
      {
        "id": 1,
        "name": "王五",
        "email": "wangwu@example.com",
        "roles": ["admin", "user"]
      }
    ],
    "pagination": {
      "page": 1,
      "total": 100,
      "perPage": 10
    }
  }
}`
        }
      ]
    }
  },
  mounted() {
    this.currentExample = this.examples[0]
    this.formatJson()
  },
  methods: {
    formatJson() {
      try {
        if (!this.inputJson.trim()) {
          throw new Error('请输入 JSON 数据')
        }
        
        const parsed = JSON.parse(this.inputJson)
        const formatted = JSON.stringify(parsed, null, 2)
        this.formattedJson = this.syntaxHighlight(formatted)
        this.hasError = false
        this.errorMessage = ''
      } catch (error) {
        this.hasError = true
        this.errorMessage = `JSON 格式错误：${error.message}`
        this.formattedJson = ''
      }
    },
    
    minifyJson() {
      try {
        if (!this.inputJson.trim()) {
          throw new Error('请输入 JSON 数据')
        }
        
        const parsed = JSON.parse(this.inputJson)
        const minified = JSON.stringify(parsed)
        this.formattedJson = this.syntaxHighlight(minified)
        this.hasError = false
        this.errorMessage = ''
      } catch (error) {
        this.hasError = true
        this.errorMessage = `JSON 格式错误：${error.message}`
        this.formattedJson = ''
      }
    },
    
    validateJson() {
      try {
        if (!this.inputJson.trim()) {
          throw new Error('请输入 JSON 数据')
        }
        
        JSON.parse(this.inputJson)
        this.hasError = false
        this.errorMessage = '✅ JSON 格式正确！'
        this.formatJson()
      } catch (error) {
        this.hasError = true
        this.errorMessage = `❌ JSON 格式错误：${error.message}`
        this.formattedJson = ''
      }
    },
    
    syntaxHighlight(json) {
      if (!json) return ''
      
      // 简化的语法高亮
      return json
        .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?)/g, (match) => {
          let cls = 'json-string'
          if (/:$/.test(match)) {
            cls = 'json-key'
          }
          return `<span class="${cls}">${match}</span>`
        })
        .replace(/\b(true|false|null)\b/g, '<span class="json-literal">$1</span>')
        .replace(/\b-?\d+(\.\d+)?([eE][+-]?\d+)?\b/g, '<span class="json-number">$&</span>')
    },
    
    clearInput() {
      this.inputJson = ''
      this.formattedJson = ''
      this.hasError = false
      this.errorMessage = ''
    },
    
    async copyOutput() {
      try {
        const text = this.formattedJson.replace(/<[^>]*>/g, '')
        await navigator.clipboard.writeText(text)
        alert('JSON 内容已复制到剪贴板！')
      } catch (err) {
        console.error('复制失败：', err)
        alert('复制失败，请手动复制内容。')
      }
    },
    
    downloadJson() {
      if (!this.formattedJson) return
      
      const text = this.formattedJson.replace(/<[^>]*>/g, '')
      const blob = new Blob([text], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'formatted.json'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    },
    
    loadExample(example) {
      this.inputJson = example.code
      this.currentExample = example
      this.formatJson()
    }
  }
}
</script>

<style scoped>
.json-formatter {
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
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
  width: 100%;
}

.input-section,
.output-section {
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.input-header,
.output-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.input-header h3,
.output-header h3 {
  margin: 0;
  color: #333;
  font-size: 16px;
}

.input-actions,
.output-actions {
  display: flex;
  gap: 8px;
}

.action-button {
  padding: 6px 12px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s ease;
}

.action-button:hover {
  background: #f0f0f0;
}

.action-button.primary {
  background: #333;
  color: white;
  border-color: #333;
}

.action-button.primary:hover {
  background: #555;
}

.action-button.danger {
  background: #666;
  color: white;
  border-color: #666;
}

.action-button.danger:hover {
  background: #888;
}

.json-textarea {
  flex: 1;
  padding: 20px;
  border: none;
  resize: none;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  line-height: 1.5;
  min-height: 400px;
  width: 100%;
}

.json-textarea:focus {
  outline: none;
}

.json-textarea.error {
  border: 2px solid #dc3545;
}

.error-message {
  padding: 10px 20px;
  background: #f8d7da;
  color: #721c24;
  border-top: 1px solid #f5c6cb;
  font-size: 14px;
}

.json-output {
  flex: 1;
  padding: 20px;
  margin: 0;
  background: #f8f9fa;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  line-height: 1.5;
  min-height: 400px;
  width: 100%;
  overflow-y: auto;
}

/* JSON 语法高亮样式 */
.json-key {
  color: #d73a49;
  font-weight: 600;
}

.json-string {
  color: #032f62;
}

.json-number {
  color: #005cc5;
}

.json-literal {
  color: #6f42c1;
  font-weight: 600;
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

.json-examples h5 {
  margin-bottom: 15px;
  color: #333;
}

.example-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.example-tab {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s ease;
}

.example-tab:hover {
  background: #f8f9fa;
}

.example-tab.active {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

.example-code {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 6px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
  line-height: 1.4;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .tool-content {
    grid-template-columns: 1fr;
    gap: 15px;
  }
  
  .input-header,
  .output-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
  
  .input-actions,
  .output-actions {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
  }
  
  .json-textarea,
  .json-output {
    min-height: 300px;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .tool-content {
    gap: 10px;
  }
  
  .input-header,
  .output-header {
    padding: 10px 15px;
  }
  
  .json-textarea,
  .json-output {
    padding: 15px;
    min-height: 250px;
  }
  
  .action-button {
    font-size: 11px;
    padding: 4px 8px;
  }
  
  .example-tabs {
    justify-content: center;
  }
  
  .example-tab {
    font-size: 11px;
    padding: 6px 12px;
  }
}
</style>