# NetToolKit - 网络工具套件

专业的网络工具套件，提供 IPv4/IPv6 网络诊断、网站检测和文档处理功能。

## 已实现功能

### 网络工具
- ✅ IPv4/IPv6 地址查询
- ✅ DNS 查询
- ✅ Ping 测试
- ✅ 子网计算
- ✅ 网站检测

### 文档工具
- ✅ Markdown 编辑器
- ✅ JSON 格式化工具
- ✅ Word 转 PDF 界面（前端演示版）
- ✅ 图片格式转换（PNG、JPG、WebP 互转）

## 待开发功能

### Word 转 PDF 完整实现
**当前状态**：前端界面已完成，需要后端支持

**所需技术**：
- 后端 API 服务（Node.js/Python/.NET）
- 文档转换工具（LibreOffice/Aspose.Words）
- 文件上传和下载处理

**开发任务**：
1. 开发 Word 转 PDF 后端 API
2. 集成前端调用逻辑
3. 部署文档转换服务

## 技术栈

- **前端**：Vue 3 + Vue Router
- **构建工具**：Vite
- **样式**：原生 CSS + 响应式设计

## 快速开始

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建
npm run build
```

## 项目结构

```
src/
├── components/          # 组件目录
│   ├── network/        # 网络工具组件
│   └── document/       # 文档工具组件
├── views/              # 页面视图
└── router/             # 路由配置
```

## 注意事项

Word 转 PDF 功能目前为演示界面，实际转换需要部署后端服务。