# TASK 14.04 · v1.4.0-rc.1 候选验收

## 14.04.01–02 数据与问答

沿用 8 个经济体、1986–2024 年的 624 条原始观测。用 npm run check:derived 复算 312 项差额、608 项同比及 16 个首年缺失状态。无新增依赖或数据。差额和同比由 JSTNEX 根据世界银行原始金额计算。

node scripts/check-derived-lookup.mjs 覆盖 1,872 次双语查询及边界用例。修复英文前置 year-over-year 解析，拒绝要求用美元回答的同比百分比问题。原始金额查询仍可指定 USD。node scripts/check-trade.mjs 覆盖 1,248 次金额查询及 624 个图表单元。

## 14.04.03–05 页面、浏览器与加载量

- 运行 npm run lint、tsc --noEmit 和预览环境 npm run build。20 页生成通过，保留两条 SCOR 流程、三个概念的既有覆盖提示。
- 运行 check-insights-browser、check-lookup、check-trade-browser、check-country-metrics-browser、check-release-browser、check-http-contracts 及 check-seo-build。新分析路径覆盖中英文和四种宽度，查询回归覆盖 Chromium、Firefox、WebKit。Mac Safari 另验印度进口额追问及美国 2024 出口同比 4.62% 跳转。实体手机延期。
- 对比本地 v1.3.0-rc.2 构建（与正式版应用代码相同），按静态 HTML 及其直接引用的去重 JS、CSS 文件分别 gzip 后求和。首页增加 5,499 字节，分析页增加 9,187 字节，印度详情增加 6,072 字节。三页直接引用的脚本数均未增加。这是估算，不含图片、字体、异步请求或缓存影响。

## 14.04.06–08 候选与发布边界

仅推送 release/1.4.0-rc.1。核对 Vercel Preview 的提交、状态、noindex、分析页与国家详情，并复查正式域名。若预览异常，留在候选分支修复。TASK 14.05 需单独授权，届时复测生产配置、核对 main 和正式域名后再打正式标签。
