# FORM UI Studio

中文 UI 设计与原型工作台。需要 Node.js 22 或更新版本，无需安装第三方依赖。

```sh
npm start
```

默认监听 3000 端口，可用环境变量 `PORT` 覆盖。

- **配色方案**提供六套明暗主题。点击色块复制颜色，或复制一整套 CSS 变量。
- **标准组件库**提供四个基础组件和四个可交互的业务实例，支持复制独立 HTML。
- **UI 风格**收录 301 套移动 App 视觉示例，按六类风格、明暗模式和关键词筛选，提供屏幕预览、色板、收藏、分享、对比与 Agent 提示词。
- **我的素材**可上传图片或收藏网址，归入设计灵感、交互动效和 UI 风格；可手动指定分类，或使用已配置的视觉模型推荐分类与标签。
- **设计词汇**整理 105 个界面设计术语，提供中文说明、界面示例和可复制的 Agent 提示词。
- **设计灵感**整理 6 个可落地的界面工作方法，提供分类搜索、交互预览、适用场景和可复制的 Agent 提示词。
- **交互动效库**收录 100 个原创移动端交互样例，按场景和平台筛选，可逐条重播并查看说明。
- **自定义模型 API**支持 OpenAI 兼容的 Chat Completions 服务，可为组件 Agent 和素材 HTML 生成配置 DeepSeek。密钥仅保存在当前页面内存中；未配置时组件 Agent 使用站内组合逻辑。
- **Figma 动效代码**可调整动效时长、缓动与位移，预览后复制 CSS keyframes 或 React/Framer Motion 代码；参数需从 Figma 原型中手动填写。
- **素材 HTML 生成**使用自定义模型 API 把素材描述渲染成可预览、可下载的 HTML/CSS 与内联 SVG，不调用图像生成接口。支持正方形、横向和纵向预览比例。
- **组件 Agent**根据中文或英文的场景关键词、主题色和明暗偏好生成可交互预览，可复制或下载 HTML，也可将当前预览录制为 WebM。视频在浏览器本地生成；网页和 MCP 调用共用组件组合逻辑。登录实例验证表单输入。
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

## 素材库存储

GitHub Pages 本身是静态托管。`public/materials-config.js` 为空时，新增素材保存在当前浏览器的 IndexedDB 中；刷新和再次打开同一浏览器仍可见，但不会同步给其他访客或设备。

要启用访客共享的云端素材库：部署 `worker/index.js`，把已有 R2 `BUCKET` 绑定用于素材文件与 JSON 元数据；在 Worker 环境设置强随机 `ASSET_ADMIN_TOKEN`，并让 `ASSET_ALLOWED_ORIGIN` 包含 `https://anoisddl.github.io`。然后将 `public/materials-config.js` 中的 `FORM_MATERIALS_API_BASE` 指向 Worker 的公开 HTTPS origin。`GET /api/assets` 对访客开放；新增、编辑和删除需要管理员口令。前端只在当前标签页会话中记住管理口令。

项目内 Worker API 已包含素材库读写接口；GitHub Pages 工作流目前只发布静态页面，不会自动部署 Worker。生产云端同步要等 Worker 部署并配置上述变量后才会启用。网址导入目前保存来源链接与可选截图，不会自动抓取需要登录或受反爬保护的页面。
