# FORM UI Studio

中文 UI 设计与原型工作台。需要 Node.js 22 或更新版本，无需安装第三方依赖。

```sh
npm start
```

默认监听 3000 端口，可用环境变量 `PORT` 覆盖。

- **动效实验室**可拖动贝塞尔控制点、输入曲线坐标、设置预览时长，以及复制 CSS 缓动函数。
- **配色方案**提供六套明暗主题。点击色块复制颜色，或复制一整套 CSS 变量。
- **标准组件库**提供四个基础组件和四个可交互的业务实例，支持复制独立 HTML。
- **UI 风格**收录 301 套移动 App 视觉示例，按六类风格、明暗模式和关键词筛选，提供屏幕预览、色板、收藏、分享、对比与 Agent 提示词。
- **设计词汇**整理 105 个界面设计术语，提供中文说明、界面示例和可复制的 Agent 提示词。
- **设计灵感**整理 6 个可落地的界面工作方法，提供分类搜索、交互预览、适用场景和可复制的 Agent 提示词。
- **交互动效库**收录 100 个原创移动端交互样例，按场景和平台筛选，可逐条重播并查看说明。
- **自定义模型 API**支持 OpenAI 兼容的 Chat Completions 服务，可为组件 Agent 配置 DeepSeek。密钥仅保存在当前页面内存中；未配置时使用站内组件组合逻辑。
- **Three.js 交互预览**可切换 3D 形体、调颜色和灯光，拖动旋转，并保存 PNG 或录制 WebM。Three.js 从 jsDelivr CDN 加载。
- **Figma 动效代码**可调整动效时长、缓动与位移，预览后复制 CSS keyframes 或 React/Framer Motion 代码；参数需从 Figma 原型中手动填写。
- **图像素材生成**通过 OpenAI Images API 生成插画、纹理或精灵图。需要单独提供 OpenAI API Key；密钥仅保留在当前页面内存中，并由站点后端转发，不写入站点存储。DeepSeek Chat API 不提供图像生成。
- **视频导出**可预览界面动效并在浏览器本地录制 WebM，同时提供 Remotion 和 HyperFrames 的起步示例。
- **组件 Agent**根据中文或英文的场景关键词、主题色和明暗偏好，从库中选取并组合组件。网页和 MCP 调用共用组合逻辑。登录实例验证表单输入。
- **设计稿转 Demo**接受最大 8 MB 的 SVG、PNG、JPEG、WebP、GIF 或 AVIF。页面将原始图像嵌入可独立打开的 HTML。上传稿件不会转换为可编辑或可交互的组件。

## MCP

服务提供 Streamable HTTP 端点 `/mcp`。可在站内 Agent 页复制端点配置和针对当前需求的调用提示词。客户端需要能访问该端点。

支持 stdio 的客户端可直接启动 `mcp.js`，例如：

```json
{
  "mcpServers": {
    "form": {
      "command": "node",
      "args": ["/workspace/ui-library/mcp.js"]
    }
  }
}
```

`list_library` 列出组件、动效预设和主题；`compose_ui` 接受 `requirements` 字符串，返回所选组件、主题和单页 HTML。

## Demo 存储

上传生成的单页 HTML 存在服务的 `data/` 目录，由同一站点的 `/d/<id>` 短路径提供。短链随当前站点的访问权限和服务生命周期生效；如需长期使用，部署时保留该目录。每个 Demo 都可以下载为独立 HTML 文件。
