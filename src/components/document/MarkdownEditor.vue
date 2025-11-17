<template>
  <div class="markdown-editor">
    <h2 class="tool-title">Markdown 编辑器</h2>
    <div class="tool-description">
      <p>在线 Markdown 编辑器，支持实时预览和语法高亮。</p>
    </div>
    
    <div class="editor-container">
      <div class="editor-section">
        <div class="section-header">
          <h3>编辑区</h3>
          <div class="toolbar">
            <button @click="insertText('**粗体**')" class="toolbar-button">粗体</button>
            <button @click="insertText('*斜体*')" class="toolbar-button">斜体</button>
            <button @click="insertText('[链接](url)')" class="toolbar-button">链接</button>
            <button @click="insertText('![图片](url)')" class="toolbar-button">图片</button>
            <button @click="insertText('- 列表项')" class="toolbar-button">列表</button>
            <button @click="insertText('> 引用')" class="toolbar-button">引用</button>
            <button @click="insertText('```\n代码块\n```')" class="toolbar-button">代码</button>
          </div>
        </div>
        <textarea
          v-model="markdownText"
          class="editor-textarea"
          placeholder="在这里输入Markdown内容..."
          @input="updatePreview"
        ></textarea>
      </div>
      
      <div class="preview-section">
        <div class="section-header">
          <h3>预览</h3>
          <button @click="copyToClipboard" class="copy-button">
            复制 HTML
          </button>
        </div>
        <div 
          class="preview-content"
          v-html="compiledMarkdown"
        ></div>
      </div>
    </div>
    
    <div class="info-section">
      <h4>Markdown 语法参考</h4>
      <div class="syntax-examples">
        <div class="syntax-item">
          <strong>标题：</strong> <code># H1</code>, <code>## H2</code>, <code>### H3</code>
        </div>
        <div class="syntax-item">
          <strong>粗体：</strong> <code>**粗体文本**</code>
        </div>
        <div class="syntax-item">
          <strong>斜体：</strong> <code>*斜体文本*</code>
        </div>
        <div class="syntax-item">
          <strong>链接：</strong> <code>[链接文本](URL)</code>
        </div>
        <div class="syntax-item">
          <strong>图片：</strong> <code>![替代文本](图片URL)</code>
        </div>
        <div class="syntax-item">
          <strong>列表：</strong> <code>- 列表项</code> 或 <code>1. 有序列表</code>
        </div>
        <div class="syntax-item">
          <strong>代码：</strong> <code>`行内代码`</code> 或 <code>```代码块```</code>
        </div>
        <div class="syntax-item">
          <strong>引用：</strong> <code>> 引用文本</code>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'MarkdownEditor',
  data() {
    return {
      markdownText: `# Markdown 编辑器

欢迎使用在线 Markdown 编辑器！

## 功能特性

- **实时预览**: 编辑时即时查看效果
- **语法高亮**: 支持代码语法高亮
- **常用工具栏**: 快速插入常用语法

## 示例代码

\`\`\`javascript
function hello() {
  console.log("Hello, Markdown!");
}
\`\`\`

> 提示：使用左侧工具栏快速插入常用语法格式。
`,
      compiledMarkdown: ''
    }
  },
  mounted() {
    this.updatePreview()
  },
  methods: {
    updatePreview() {
      // 简化的 Markdown 解析
      this.compiledMarkdown = this.parseMarkdown(this.markdownText)
    },
    
    parseMarkdown(text) {
      // 简化的 Markdown 解析器
      return text
        // 标题
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        // 粗体
        .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
        // 斜体
        .replace(/\*(.*?)\*/gim, '<em>$1</em>')
        // 代码块
        .replace(/```([\s\S]*?)```/gim, '<pre><code>$1</code></pre>')
        // 行内代码
        .replace(/`(.*?)`/gim, '<code>$1</code>')
        // 链接
        .replace(/\[(.*?)\]\((.*?)\)/gim, '<a href="$2" target="_blank">$1</a>')
        // 图片
        .replace(/!\[(.*?)\]\((.*?)\)/gim, '<img src="$2" alt="$1" style="max-width: 100%;">')
        // 无序列表
        .replace(/^\s*[-*] (.*$)/gim, '<li>$1</li>')
        .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
        // 有序列表
        .replace(/^\s*\d+\. (.*$)/gim, '<li>$1</li>')
        .replace(/(<li>.*<\/li>)/s, '<ol>$1</ol>')
        // 引用
        .replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>')
        // 换行
        .replace(/\n/g, '<br>')
    },
    
    insertText(syntax) {
      const textarea = this.$el.querySelector('.editor-textarea')
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const selectedText = this.markdownText.substring(start, end)
      
      let newText
      if (selectedText) {
        // 如果有选中文本，在选中文本周围插入语法
        if (syntax.includes('**')) {
          newText = this.markdownText.substring(0, start) + 
                   '**' + selectedText + '**' + 
                   this.markdownText.substring(end)
        } else if (syntax.includes('*')) {
          newText = this.markdownText.substring(0, start) + 
                   '*' + selectedText + '*' + 
                   this.markdownText.substring(end)
        } else if (syntax.includes('`')) {
          newText = this.markdownText.substring(0, start) + 
                   '`' + selectedText + '`' + 
                   this.markdownText.substring(end)
        } else {
          newText = this.markdownText.substring(0, start) + 
                   syntax + 
                   this.markdownText.substring(end)
        }
      } else {
        // 如果没有选中文本，直接插入语法
        newText = this.markdownText.substring(0, start) + 
                 syntax + 
                 this.markdownText.substring(start)
      }
      
      this.markdownText = newText
      this.updatePreview()
      
      // 重新聚焦到文本框
      textarea.focus()
    },
    
    async copyToClipboard() {
      try {
        await navigator.clipboard.writeText(this.compiledMarkdown)
        alert('HTML内容已复制到剪贴板！')
      } catch (err) {
        console.error('复制失败:', err)
        alert('复制失败，请手动复制内容。')
      }
    }
  }
}
</script>

<style scoped>
.markdown-editor {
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

.editor-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 20px;
  min-height: 600px;
  margin-bottom: 30px;
  width: 100%;
}

.editor-section,
.preview-section {
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.section-header h3 {
  margin: 0;
  color: #333;
  font-size: 16px;
}

.toolbar {
  display: flex;
  gap: 5px;
}

.toolbar-button {
  padding: 6px 12px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s ease;
}

.toolbar-button:hover {
  background: #333;
  color: white;
  border-color: #333;
}

.copy-button {
  padding: 6px 12px;
  background: #333;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: background 0.2s ease;
}

.copy-button:hover {
  background: #555;
}

.editor-textarea {
  flex: 1;
  padding: 20px;
  border: none;
  resize: none;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  line-height: 1.5;
  width: 100%;
  min-height: 400px;
}

.editor-textarea:focus {
  outline: none;
}

.preview-content {
  flex: 1;
  padding: 20px;
  line-height: 1.6;
  width: 100%;
  min-height: 400px;
  overflow-y: auto;
}

.preview-content h1,
.preview-content h2,
.preview-content h3 {
  margin-top: 0;
  margin-bottom: 16px;
  color: #333;
}

.preview-content h1 {
  font-size: 2em;
  border-bottom: 1px solid #eaecef;
  padding-bottom: 8px;
}

.preview-content h2 {
  font-size: 1.5em;
}

.preview-content h3 {
  font-size: 1.25em;
}

.preview-content p {
  margin-bottom: 16px;
}

.preview-content ul,
.preview-content ol {
  margin-bottom: 16px;
  padding-left: 2em;
}

.preview-content li {
  margin-bottom: 4px;
}

.preview-content blockquote {
  margin: 16px 0;
  padding: 0 16px;
  border-left: 4px solid #dfe2e5;
  color: #6a737d;
}

.preview-content pre {
  background: #f6f8fa;
  padding: 16px;
  border-radius: 6px;
  margin-bottom: 16px;
}

.preview-content code {
  background: #f6f8fa;
  padding: 2px 4px;
  border-radius: 3px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 0.9em;
}

.preview-content a {
  color: #0366d6;
  text-decoration: none;
}

.preview-content a:hover {
  text-decoration: underline;
}

.info-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.info-section h4 {
  margin-bottom: 15px;
  color: #333;
}

.syntax-examples {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 15px;
  width: 100%;
}

.syntax-item {
  padding: 8px;
  background: #f8f9fa;
  border-radius: 4px;
  font-size: 14px;
}

.syntax-item code {
  background: #e9ecef;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 0.9em;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .editor-container {
    grid-template-columns: 1fr;
    min-height: 400px;
  }
  
  .editor-section,
  .preview-section {
    min-height: 300px;
  }
  
  .toolbar {
    flex-wrap: wrap;
  }
  
  .toolbar-button {
    font-size: 11px;
    padding: 4px 8px;
  }
}

@media (max-width: 480px) {
  .editor-container {
    gap: 15px;
  }
  
  .section-header {
    padding: 10px 15px;
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
  
  .editor-textarea,
  .preview-content {
    padding: 15px;
  }
  
  .syntax-examples {
    grid-template-columns: 1fr;
  }
}
</style>