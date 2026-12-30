# TASK 13 · 贸易历史候选 v1.3.0-rc.1

## 13.00 覆盖

2026-12-30 UTC 从 World Bank 的 World Development Indicators（source 2）取得 [货物与服务出口额](https://data.worldbank.org/indicator/NE.EXP.GNFS.CD) 和 [货物与服务进口额](https://data.worldbank.org/indicator/NE.IMP.GNFS.CD)，均为当年美元。上游数据集更新日为 2026-12-16，单条修订日期未知。按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 和 [数据条款](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) 保留来源。本站筛选、翻译、排版并换算图表显示单位。金额变化受价格及汇率影响，不能据此推断实物量或双边贸易。

16 份单国响应共 1056 格，940 个有效数字，116 个空值。越南从 1986 年起有值，美国和日本止于 2024 年。采用共同完整区间 1986–2024，较 v1.2.1 新增 576 条。其余 316 条仅在取证文件中保留。出口批量请求超时，改用单国；进口另有批量回放核对。进口说明页直连受限，许可经官方页面搜索索引核对。

## 13.01 重放和切换

保留旧快照。新版 [清单](../data/trade-20261230/manifest.json) 固定起止年份、请求 URL、时间和原始文件摘要。每项指标的批次为该组八个文件的取证信息按 ISO3 键排序序列化后的 SHA-256，取数时间取组内最后完成时刻（UTC 秒）。逐国时间见清单。生成器用十进制字符串保存精度，旧 48 条按数值核对，差异阻止构建。未将早期试点相加。

运行 python3 scripts/check-trade.py --print 可输出可复现快照。npm run validate:data 验证原始文件及快照。服务端另核对快照摘要。更换批次时需同时复核清单、旧值差异、年份窗口、服务端固定摘要和验收期望。回退采用完整 v1.2.1 提交 73f0dfd，避免版本混用。

## 13.02 使用

分析页默认最近十个已发布年份，支持 5、10、20 年和全部。直接选择早期年份会展开全期。鼠标划过或触摸图表选择年份，年份下拉框按上键向更新年份移动，下键向更早年份移动。国家页默认十行，可展开全部。查询面板将共同字段按国家及指标分组传送，数据在浏览器内查询。

## 13.03 验收流程

运行 npm run lint、npm run build、node scripts/check-trade.mjs 及旧试点校验。预览构建使用 VERCEL_ENV=preview。运行 check-seo-build.mjs 和 check-http-contracts.mjs 时添加 --preview。浏览器沿用 TASK 12 的 JSTNEX_TEST_URL、JSTNEX_BROWSER_OUTPUT 和 JSTNEX_PLAYWRIGHT_MODULE，执行 check-lookup、check-country-metrics-browser、check-trade-browser、check-release-browser 四个 mjs 脚本。检查中英文、跨年、图表、旧链接、越界、键盘和控制台错误。实体手机继续延期。候选分支不切换正式域名。
