# @drip/analytics-sdk

零运行时依赖的多租户 Web 分析前端 SDK，提供预构建的 ESM 产物、完整 TypeScript 类型声明（`.d.ts`）与浏览器 IIFE 脚本。

## 安装

该发布仓库仅包含预编译产物，可直接通过 GitHub tag 安装，无需在安装期执行编译：

```json
{
  "dependencies": {
    "@drip/analytics-sdk": "github:dripai/analytics-sdk#v0.1.0"
  }
}
```

或使用 `pnpm` 直接安装：

```bash
pnpm add github:dripai/analytics-sdk#v0.1.0
```

## 导出入口

- `@drip/analytics-sdk`（`.`）：核心客户端 `createAnalytics`、全部适配器与清洗工具函数及类型定义
- `@drip/analytics-sdk/mpa`（`./mpa`）：MPA / Astro 页面自动埋点适配器 `attachMpaAutoTrack`
- `@drip/analytics-sdk/vue-router`（`./vue-router`）：Vue Router 适配器 `attachVueRouter`
- `dist/analytics.iife.js`：独立 `<script>` 引入的 IIFE 构建产物（全局变量 `DripAnalytics`）

## 使用示例

### 1. 基础客户端与 MPA 自动埋点

```ts
import { createAnalytics } from '@drip/analytics-sdk';
import { attachMpaAutoTrack } from '@drip/analytics-sdk/mpa';

const client = createAnalytics({
  siteId: 'drip-quant',
  app: 'portal',
  endpoint: '/_t/collect',
});

const detach = attachMpaAutoTrack(client);
```

- 自动采集 `page_view`、带 `[data-track]` 元素的 `cta_click`，以及在 `visibilitychange`（`hidden`）/`pagehide` 时触发 `page_leave` 并调用 `flush()`。
- 可通过 `<meta name="analytics-route-template" content="/strategies/{slug}">` 或 `options.routeTemplate` 指定归一化路由模板。

### 2. Vue Router 适配器

```ts
import { createAnalytics } from '@drip/analytics-sdk';
import { attachVueRouter } from '@drip/analytics-sdk/vue-router';

const client = createAnalytics({
  siteId: 'drip-quant',
  app: 'user',
  endpoint: '/_t/collect',
});

client.setIdentityToken(analyticsToken);
const detach = attachVueRouter(client, router, { basePath: '/app' });
```

### 3. IIFE 脚本直引

```html
<script
  defer
  src="/analytics.iife.js"
  data-site-id="drip-quant"
  data-app="portal"
  data-endpoint="/_t/collect"
></script>
```

通过 `data-site-id` 自动初始化并挂载到 `window.__dripAnalytics`；设置 `data-auto-mpa="false"` 可关闭自动 MPA 绑定。

## 关键行为与隐私约束

- **零安装期构建依赖**：发布包不依赖 `devDependencies` 或构建脚本。
- **静默降级**：存储异常或网络请求失败不会抛出未捕获异常，也不会阻塞宿主应用。
- **Query 参数白名单**：仅提取 `utm_source`、`utm_medium`、`utm_campaign`、`utm_content`、`utm_term`；`path` 剥离 query 与 hash 并截断至 255 字符。
- **传输策略**：批量 `POST` 上报（`keepalive: true`、`credentials: 'omit'`），单条 `props` 序列化超过 2048 字节时自动丢弃。
