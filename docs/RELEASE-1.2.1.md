# JSTNEX v1.2.1-rc.1 · TASK 12.05

## 01 范围与状态

候选分支 release/1.2.1-rc.1，基线 b428898。正式站仍为 v1.2.0，提交 150564031557a0ce5f4ec3a9102a72cf08722691。候选包版本不代表正式发布。本轮不创建正式标签。

- 全站 ⌘K / Ctrl+K 查询。支持双语单国单年、追问、澄清、14 个概念定位。问题保留在面板内，年度比较链接只携带代码、指标和年份。
- [八国贸易快照](TASK-12.04.md)覆盖 2022–2024 年货物与服务进出口额。48 条记录独立于历史试点，不与旧六条相加。来源、修订差异和许可边界沿用该报告。
- 修正大写印度代码 IN 放在年份之前时被当成介词的问题。缺失指标时同时提示进口和出口。多国比较通过分析页完成。生成模型未启用。

## 02 本机验收

分别以 VERCEL_ENV=production 与 preview 构建，均设置 NEXT_PUBLIC_SITE_URL=https://jstnex.vercel.app。分别执行 check-seo-build.mjs 和 check-http-contracts.mjs，预览加 --preview。每套 21 路径检查通过，正式构建包含 14 个站点地图条目，预览禁止索引。

Chrome 对 14 路由各检查两种语言，展开企业筛选后扫描可见控件名称、唯一 ID、单一主标题和横向溢出，23 个不同站内目标可达。检查为启发式检查，未做屏幕阅读器认证。本机混合缓存样本的压缩 HTML 为 11,893–17,093 字节，DOMContentLoaded 为 8–48 毫秒，不代表线上性能或核心网页指标。

Chromium、WebKit、Firefox 查询回归通过。Chrome 国家页 48 组、贸易比较 8 组、计算器 24 例通过。Mac Safari 26.6.2 通过首页播放、暂停、缩放、吊具切换、六个内页、印度进口额追问和跨页面比较。实体手机按此前决定延期。

## 03 数据与回退

运行 npm run validate:data 和 node scripts/check-trade.mjs。前者重放两个原始批次，后者逐条比对 96 个双语查询和 48 个图表数值。历史试点保留原有 5 条覆盖提示。重新取数时先复核 [出口](https://data.worldbank.org/indicator/NE.EXP.GNFS.CD)、[进口](https://data.worldbank.org/indicator/NE.IMP.GNFS.CD)、[世界银行数据条款](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) 及 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，不要把数据许可扩展至其他第三方内容。

正式发布需单独授权。待授权后重新核对远端 main、候选分支和标签空缺，更新根包与锁文件根版本至 1.2.1，移除候选标记，复跑构建和验收。只允许快进 main。确认生产部署 READY、域名与提交一致、搜索索引及抽样数据通过后再创建注释标签。若来源或金额错配、主要路径不可用，恢复 v1.2.0 部署 dpl_kS343SrjPkydqbCK3MNcgvrbD1ab，核对正式域名、索引、六条旧观测和域名自动分配状态。保留故障记录，修复后重新走候选流程。

## 04 核查限制

数据契约 25 个隔离用例通过，源 JSON 未变。浏览器自动访问世界银行两个指标页遇到 403 验证页，CC BY 4.0 页面返回 200。指标页直连可用性待人工复核，已保存数据的回放通过。
