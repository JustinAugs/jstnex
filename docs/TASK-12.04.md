# TASK 12.04 · 八国贸易数据与模型评估

## 12.04.01–02 数据边界

预览快照位于 data/trade-20261229。八个经济体为中国、美国、德国、日本、韩国、新加坡、印度和越南。2022–2024 年各三条年度观测，两项指标各 24 条。2026-12-29 通过 HTTPS 读取 World Bank WDI 数据源 2，响应中的上游更新日为 2026-12-16。manifest.json 保存固定请求、取数时刻及四项响应的 SHA-256。[出口](https://data.worldbank.org/indicator/NE.EXP.GNFS.CD) 与 [进口](https://data.worldbank.org/indicator/NE.IMP.GNFS.CD) 均为国民账户的货物和服务总额，单位是当年美元。两项页面列示 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，使用时保留机构、来源、许可、页面链接及本站的翻译和格式说明。参考[世界银行数据条款](https://www.worldbank.org/en/about/legal/terms-of-use-for-datasets)。仅对本批所列指标验收，不将数据许可延伸到知识文章或其他序列。

[上次差异审计](TASK-12.03-LOOKUP.md) 的两份数据哈希与本次相同。对比旧六条，美国未变，中国 2022、2023、2024 年分别修订 +0.06、−1.03、−0.03 USD。六条旧数据只供历史回归，不与新数据相加。原有 68 条数据校验统计包含旧试点；新 48 条另行验证。

重新验证时运行 npm run validate:data。独立验证器 scripts/check-trade.py 绑定已审阅清单并重放原始回执，按十进制字符串检查输出、指标身份、年份、重复键、国家映射和缺失。服务端 readTradeMetrics 再校验成品哈希。任何差异均拒绝继续使用。下次更新须重新取得同一上游批期的两套数据与元数据，另建日期目录，审阅差异和许可，再更新两处固定哈希。旧 acquire-wdi.py 只适用历史试点，本轮没有开启自动刷新。

## 12.04.03–04 交互

国家页切换指标。查询面板支持单国、单年、单指标及后续追问。年度对比入口仅用国家代码、年份与指标构造链接，查询文本不出浏览器。趋势页选取任意两个经济体比较同一指标，或者比较一个经济体的进出口。图表仅使用浮点数定位，精确表保留源小数。国家页最多显示两位小数。地图覆盖不等于双边贸易流向。多国比较使用界面，暂不解析自由文本的多国计算。

## 12.04.05 模型选择

当前保留本地规则和可追溯数字，模型费用为零。48 个数值用键查找即可，无需向量数据库。若独立问法测试显示持续的意图识别问题，再试验只输出结构化条件的模型。候选 [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna) 与 [GPT-5.4 mini](https://developers.openai.com/api/docs/models/gpt-5.4-mini) 均为文档评估，没有调用或测得准确率与延迟。

按每次 800 输入和 120 计费输出 token、每月一万次未缓存文本请求估算。按文档每百万输入/输出美元单价 0.10/0.50 与 0.75/4.50，分别约 1.40 和 11.40 美元。未计重试、工具、区域费、额外推理、托管及税。启用前重新核对价格和账号资格。

依照[接口数据政策](https://platform.openai.com/docs/guides/your-data)，默认不用于训练，滥用监控日志通常可保留至 30 天，另有例外。未批准外发前保持本地。若试验，先明确告知用户并提供本地选项，只提交脱敏的单条问法，禁止发送历史或密钥，服务端限流、限制预算及超时。只接受国家、年份、指标和澄清状态的白名单，禁止模型生成数值、执行查询指令或决定来源网址。错误、超时、低置信或不支持的条件回到选择器。评估中英文独立样本的条件匹配、拒答错误、延迟和成本；数值或来源错配阻止发布。

## 12.04.06 发布建议

历史基线运行 check-retrieval.mjs、check-conversation.mjs、check-country-metrics.mjs 和 check-analytics.mjs。当前数据运行 check-trade.mjs、check-trade-browser.mjs、check-country-metrics-browser.mjs、check-lookup.mjs、check-http-contracts.mjs --preview 和 check-release-browser.mjs。浏览器环境设置沿用 TASK 12.02。

当前仅为预览。建议将 TASK 12.00–04 合并作为 v1.2.1 候选，正式发布前复核两个来源、抽样数值、Mac Safari 与历史链接，完成版本说明和生产构建；实体手机仍按原安排延后。获授权后才推送 main、核对索引、生产域名与 SHA，最后打标签。出现数值或来源错误优先回退至 v1.2.0 的部署 dpl_kS343SrjPkydqbCK3MNcgvrbD1ab，检查域名和自动分配。
