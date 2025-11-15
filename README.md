# Unit Test Generator

一个把用户粘贴的函数/方法自动换成单元测试骨架的工具。界面默认 JavaScript，支持 TypeScript/ Python；同时可选连接 Mastra 代理，让后端也能参与模板生成。

## 架构概览

- `shared/test-template.ts` 保存识别方法名 & 渲染各种语言测试框架的逻辑，前端 + 后端共享同一个代码。
- `src/App.tsx` 提供语言切换、代码输入、生成按钮和模板展示，默认用本地逻辑，若配置了 `VITE_UNIT_TEST_API` 会尝试调用后端 Mastra 代理。
- `mastra/` 定义 `unitTestAgent` + `unitTestTool`，工具侧用 `@mastra/core/tools` 包封装输入校验、输出 schema，agent 附带运行说明，未来可以接入真正的 LLM。
- `worker/index.ts` 是一个 Cloudflare Worker，接收 `POST /api/unit-tests/generate` 请求并调用 `unitTestTool`，返回 `{ template }`；同样可部署到 Wrangler 或其他 Serverless 环境。

## 运行步骤

1. `cp .env.example .env`，设置 `VITE_UNIT_TEST_API`（例如 `http://localhost:8787`）并填入 `OPENAI_API_KEY`（若要用 Mastra agent 直接调 OpenAI）。
2. `npm install`
3. `npm run dev` – 启动 Vite 前端。
4. 若需要本地运行代理：`npx wrangler dev worker --local` （确保 `wrangler` 已安装）并把地址填入 `.env`。

## API 说明（由 worker 暴露）

`POST /api/unit-tests/generate`

请求体：

```json
{
  "language": "js",
  "snippet": "function fetchName(id) { ... }"
}
```

返回：

```json
{
  "template": "// 生成的测试代码"
}
```

Worker 会通过 `unitTestTool` 运行 `buildUnitTest`，后端也会执行相同逻辑，方便将来再接入真实的 Mastra agent + LLM。

## 构建 & 校验

- `npm run build` – 生成打包产物。
- `npm run preview` – 本地预览生产构建。
- `npm run lint` – ESLint 校验。

## 运行环境提示

- Node.js 20.19+（当前 20.15.1 会提示 Vite/Undici 要求 20.19+，但项目依旧能安装/构建）。
- 生产部署 `wrangler` 需要配置 `OPENAI_API_KEY`（用于 Mastra agent 调用模型）并设置 `VITE_UNIT_TEST_API` 指向 Worker 地址。
