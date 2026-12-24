# TASK 11.06 发布候选与恢复清单

## 01 发布范围

正式站 jstnex.vercel.app 对应 main 的 f89ff7c，Vercel 部署 `dpl_CdTQDFRAmjJC8pkfxMEvTrNpE8aL`。候选 design/h05-05-home-atlas 的 9f4b99e 对应 [Preview](https://jstnex-mc648q4zg-justinaugs.vercel.app/analytics#coverage-map)，部署 `dpl_Ekb7cy2BAwe98xgY7gBUFWNNfVWV`。核查时两者均 READY。

相对生产基线共 10 个提交、57 个文件，包含全站插画与交互、工具结果单位、静态快照恢复加固和分析页。趋势图与精确值表仅覆盖中美 2022—2024 年的六条出口额观测。八个地图点中六个仅有档案。本次未发布新数据、数据库或 AI 功能。

## 02 验收

候选本地生产配置下 lint、20 页构建、SEO、21 条 HTTP 检查、分析与国家指标契约通过。68 条记录零错误，五项 L01 覆盖提示保留。Chrome、Firefox、WebKit 在中英双语和 320、390、768、1440 像素下合计 24 组路径通过。

待验收设备分别记录型号、系统、浏览器版本、语言和结果。Safari 需启用远程自动化或手动验收。实体手机需连接设备或由持机者实测。两端从首页进入 Global，再进入 Analytics，对照表格切换年份与语言，依次选择八点，打开国家详情并返回。桌面检查键盘焦点，手机检查横竖屏、触控误选、文字截断和横向溢出。补查工具结果单位与首页导航。出现失败时记录路径并复测。

## 03 发布与恢复

1. 再查远端 main、候选 SHA、正式域名绑定及设备结果。如生产基线变动，更新差异和回退点。确认版本、发布时间和生产授权后再操作 main。
2. 使用生产环境构建，核对最终 SHA 和环境。若采用暂存生产构建，先验证再提升。正式域名复测首页、Global、Analytics、国家详情、工具、地图资源、canonical、robots 与 sitemap。核实正式页无预览 noindex。
3. 关键入口不可用、数据不一致或正式站索引被阻止时，停止发布。若已切流，使用 Vercel Rollback 恢复发布前确认的生产部署。核对域名重新指向旧部署并复测旧站入口与索引。旧站未提供 Analytics。回退后复查自动域名分配，再安排修复发布。此处只记录方案，未执行线上回退。
