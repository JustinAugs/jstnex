/*
  zh.ts — 中文字案字典

  Dictionary 是从 en.ts 推导出来的类型，所以这里少写任何一个字段都会报错。
  注意：JSTNEX 是品牌名，任何语言下都不翻译。
*/
import type { Dictionary } from "./index";

const zh: Dictionary = {
  lookup: {
    follow: "那美国呢？试试“换成2023年”",
    askCountry: "请选择国家",
    askYear: "请选择年份",
    askMetric: "请选择查询指标",
    useExports: "查询货物与服务出口额",

    open: "查询",
    title: "查数据与概念",
    close: "关闭查询",
    question: "输入问题",
    submit: "查询",
    placeholder: "输入查询问题",
    example: "查找 EOQ",
    country: "国家",
    year: "年份",
    source: "来源与口径",
    checked: "核对日期",
    compare: "查看年度对比",
    library: "查看概念详解",
    scope: "覆盖八个经济体 {range} 年的货物与服务进出口额，按当年美元计价。",
    empty: "请先输入问题，或直接选择国家和年份。",
    license: "数据许可",
    examples: "试试",
  },
  workshop: {
    inputs: "查看基准参数",
    roles: "按供应链角色浏览",
    hint: "选择模型筛选企业，再次选择可取消该角色。",
    save: "保留结果作对比",
    remove: "移除基准",
    baseline: "基准",
    current: "本次",
    compare: "修改输入并重新计算，即可比较两次结果。",
    eoq: "单次订货量",
    safetyStock: "缓冲库存",
    reorderPoint: "补货触发点",
    inventoryTurnover: "库存周转次数",
    select: "在图中选择年份",
    export: "出口额",
  },
  analytics: {
    outbound: "出口额",
    inbound: "进口额",
    both: "进出口对比",
    measure: "贸易指标",
    first: "国家或地区",
    second: "对比对象",
    scope: "八个经济体 {range} 年的货物与服务贸易额，按当年美元计价，不代表实物货运量。",

    mapNote: "城市点位用于定位经济体档案，两幅地图分区展示；指标覆盖以发布数据为准。",
    world: "美洲、欧洲与南亚",
    eastAsia: "东亚与东南亚",
    mapUnavailable: "地图暂不可用，可通过下方目录链接访问。",
    mapOpen: "打开经济体档案",
    mapPrompt: "选择点位可查看覆盖情况并打开档案。",
    mapCredit: "陆地轮廓和城市点位来自 Natural Earth",
    title: "贸易趋势",
    back: "返回国家目录",
    trend: "年度趋势",
    selectYear: "对比年份",
    comparison: "经济体对比",
    chartUnit: "图表刻度单位为万亿当年美元",
    exact: "年度精确值",
    tableCaption: "自然年 · 当年美元 · 保留来源提供的小数位",
    source: "来源与发布记录",
    upstream: "上游数据集更新日期",
    batch: "发布批次",
    coverage: "目录覆盖",
    outside: "目录以外的经济体未纳入本次试点。",
    covered: "有指标覆盖",
    directoryOnly: "仅有档案",
    empty: "暂无获准发布的出口额观测。",
    entry: "贸易趋势",
  },
  countryMetrics: {
    "title": "宏观经济背景",
    "uncovered": "当前数据集尚未覆盖此经济体，不表示其出口额为零。",
    "scope": "按当年价格及美元计价的年度货物与服务出口额。这是国民账户指标，不代表实物货运量或供应链实力排名。",
    "caption": "{range}自然年 · 当年美元（USD）· 未缩放，显示最多两位小数",
    "year": "自然年",
    "value": "出口额（USD）",
    "missing": "暂无数据",
    "source": "这些观测的来源",
    "retrieved": "取用日期（UTC）",
    "checked": "本站核对日期",
    "license": "许可与使用条件",
    "terms": "世界银行附加条款"
},
  nav: {
    home: "首页",
    global: "全球",
    supplyChain: "供应链",
    companies: "企业",
    tools: "工具",
    openMenu: "切换导航菜单",
  },

  language: {
    label: "语言",
  },

  hero: {
    cycle: {
      zoom: "装卸特写",
      wide: "港区全景",
      lift: "从船起吊",
      transfer: "移向岸边",
      lower: "落到拖车",
      release: "吊具分离",
      pickup: "从车起吊",
      return: "移向船舶",
      stow: "放回甲板",
      play: "继续播放",
      pause: "暂停播放",
      seek: "拖动查看装卸过程",
    },
    titleTop: "看懂全球",
    titleBottom: "供应链",
    description: "从港口出发，了解货物怎样在国家、企业与运输网络之间流动。",
    primaryCta: "探索国家",
    secondaryCta: "探索供应链",
    views: { label: "港口视角", harbor: "港区", quay: "岸桥", lift: "吊具" },
    harborCaption: "港区示意：集装箱船、岸桥与堆场",
    illustrationCaption: "全球供应网络示意图 · 节点及连线均为示意",
    globe: {
      label: "交互式全球供应网络示意图",
      hint: "在网络中选择一个国家。",
      viewDetail: "查看国家详情",
      close: "关闭",
    },
  },

  atlas: {
    search: "搜索国家、国家代码或港口",
    reset: "清除搜索和筛选",
    scenes: {
      warehouse: "仓库装卸区", rail: "铁路货运", air: "航空货运",
      harbor: "港区作业", transfer: "港口转运", quay: "岸桥装卸",
    },
    generic: "概念模型，不对应具体设施",
    inspect: "认识吊装结构",
    closer: "放大角件连接处",
    overview: "返回整体视图",
    detail: "局部示意图中的吊具位于顶部角件上方",
    parts: [
      { name: "吊索", note: "沿着深色吊索向下看，它连接到橙色框架上的吊耳。" },
      { name: "吊具", note: "橙色框架跨过箱顶，将四个锁头分别对准箱体四角。" },
      { name: "角件", note: "锁头与角柱顶端的角件连接。这个视角只能看到外部，内部锁紧机构未展示。" },
    ],
    countries: {
      title: "从新加坡看转运",
      description: "货物有时需要在港口换船。打开新加坡资料，了解转运枢纽在区域货物流动中的角色。",
      profile: "阅读新加坡资料",
      directory: "查看完整国家目录",
      oneProfile: "{count} 个资料",
      manyProfiles: "{count} 个资料",
      caption: "转运场景示意：同一港区内的两艘货船",
    },
    shipping: {
      quay: {
        title: "船舶与码头交接",
        description: "岸桥跨越船舶与码头，完成船岸之间的集装箱装卸。",
        caption: "船岸交接示意：岸桥跨过船舶与码头",
      },
      lift: {
        title: "吊具怎样抓住箱体",
        description: "起重机吊具锁住集装箱顶部的角件，使箱体能够被提起和转移。",
        caption: "吊装示意：吊具与集装箱顶部",
      },
      handoffs: "运输过程中，还会遇到单证、清关和后续运力的交接。",
      unit: "一个 20 英尺标准箱等于 1 TEU。",
      library: "浏览供应链知识库",
    },
    credit: "JSTNEX 原创三维模型，使用 Blender 渲染。港口与设备为概念示意。",
  },

  snapshot: {
    eyebrow: "全球概览",
    title: "示例数值与站内覆盖",
    demoBadge: "演示数据",
    coverageBadge: "站内覆盖",
  },

  network: {
    eyebrow: "全球网络",
    title: "观察世界的三个角度",
    description: "浏览国家档案、港口索引与供应链知识。",
    explore: "查看",
  },

  // regions —— 大区显示名（Global 页与 Companies 页共用，字段结构同 en.ts）
  regions: {
    asia: "亚洲",
    europe: "欧洲",
    northAmerica: "北美洲",
  },

  global: {
    eyebrow: "全球网络",
    // G-06：原标题「一个国家，一张网络」是 "country by country" 的直译，
    // 「一张网络」的量词搭配生硬。改成动作 + 对象，读起来更像产品而不是口号。
    title: "按国家，看懂全球网络",
    description:
      "塑造货物流向的经济体——它们在网络中扮演什么角色、哪些港口是它们的门户、各自最脆弱的环节在哪里。",
    demoBadge: "演示数据",
    filterLabel: "按大区筛选",
    filterAll: "全部",
    countLabel: "个国家",
    // 卡片底部的动作行：让「整张卡可点」这件事对触屏用户也可见（G-07）
    cardAction: "查看档案",
    exploration: {
      "portsTitle": "港口索引",
      "portsNote": "按国家整理现有档案中的港口。这是人工整理的索引，并非排名或实时流量地图。",
      "networkTitle": "探索供应网络",
      "networkNote": "从企业角色与供应链知识继续探索。这里提供目录入口，不代表已核验的关系图谱。",
      "companies": "浏览企业",
      "concepts": "浏览供应链知识"
},
    labels: {
      role: "网络中的角色",
      ports: "主要港口",
      exports: "主要出口",
      strength: "结构性优势",
      risk: "主要脆弱点",
    },
    note: "以上描述为一般性特征，并非官方统计数据；港口以通用英文名称列出。",
  },

  countryDetail: {
    // 动作 + 目标，链接文本本身就说明去向（G-04）
    back: "返回国家目录",
    note: "以上描述为一般性特征，并非官方统计数据；港口以通用英文名称列出。",
    labels: {
      ports: "主要港口",
      exports: "主要出口",
      strength: "结构性优势",
      risk: "主要脆弱点",
      source: "来源",
    },
  },

  supplyChain: {
    eyebrow: "供应链",
    title: "供应链如何运作",
    description:
      "概念、流程与指标——货物如何被采购、制造、运输与退回的全部机理。",
    scor: {
      attribution: "SCOR DS归属于美国供应链管理协会（ASCM）。这里的双语学习说明不是标准原文，也不是获授权的官方译本。",
      original: "查看原始标准",
      guidance: "ASCM使用指引",
      eyebrow: "SCOR 数字标准",
      title: "七个流程，覆盖每一条供应链",
      description:
        "SCOR 把任何供应链都描述为七个流程。下面每个概念都落在其中之一。",
    },
    library: {
      eyebrow: "概念库",
      title: "一个一个讲清楚的概念",
      description:
        "每条都回答四个问题：它是什么、为什么重要、怎么衡量、属于哪个流程。",
      filterLabel: "按主题筛选",
      filterAll: "全部",
      countLabel: "个概念",
    },
    labels: {
      topic: "主题",
      level: "层级",
      definition: "定义",
      whyItMatters: "为什么重要",
      metrics: "如何衡量",
      relatedCountries: "相关国家",
      scorProcess: "SCOR 流程",
      source: "来源",
    },
    levels: {
      fundamental: "基础",
      intermediate: "进阶",
      advanced: "高级",
    },
    note: "知识内容由人工整理。统计数据将在接入经过验证的数据源后补充。",
  },

  insights: {
    eyebrow: "供应链洞察",
    title: "从基础开始",
    description: "为学生而写的简短实用讲解，不是教科书式的空话。",
    read: "阅读",
  },

  // companies —— 前三项给首页 Companies 区块用，其余给 Companies 页面用（字段结构同 en.ts）
  companies: {
    eyebrow: "企业",
    title: "全球供应网络企业",
    description: "从它们的网络、资产与供应链模式来理解。",

    page: {
      eyebrow: "企业",
      title: "谁参与全球供应网络？",
      description:
        "从供应链角色的角度浏览企业——按行业、地区与供应链角色筛选，而不是按规模或排名。",
      countLabel: "家企业",
      note: "以上企业条目均为供应链视角的定性观察，不展示营收、市场份额、排名或业绩数字。",
    },

    search: {
      label: "搜索企业",
      placeholder: "搜索企业……",
    },

    filters: {
      industry: "行业",
      region: "地区",
      role: "供应链角色",
      all: "全部",
      filterByIndustry: "按行业筛选",
      filterByRegion: "按地区筛选",
      filterByRole: "按供应链角色筛选",
    },

    // 行业显示名：数据里是 technology 这类稳定 id，不能直接显示给用户
    industries: {
      technology: "科技",
      automotive: "汽车",
      logistics: "物流",
      manufacturing: "制造",
      retail: "零售",
      energy: "能源",
      pharmaceuticals: "制药",
      semiconductors: "半导体",
    },

    // 供应链角色：同样避开「行业龙头 / 市场领先 / 最佳供应商」这类主观评价
    roles: {
      "brand-integrator": "品牌 / 系统整合商",
      manufacturer: "制造商",
      supplier: "供应商",
      "logistics-provider": "物流服务商",
      retailer: "零售商",
      "technology-provider": "技术提供商",
      "raw-material-energy": "原材料 / 能源",
    },

    labels: {
      source: "来源",
      industry: "行业",
      role: "供应链角色",
      location: "所在地",
      keyActivities: "关键活动",
      strength: "优势",
      risk: "风险",
    },

    empty: {
      title: "未找到相关企业。",
      description: "换个搜索词，或清除某个筛选条件。",
    },
  },

  tools: {
    eyebrow: "工具",
    title: "供应链计算器",
    description: "公式简单透明，并把计算逻辑直接展示出来。",
    open: "打开",
    disclaimer: "所有计算器均采用简化教学模型，并非企业级预测系统。",

    // TASK 06：计算器界面（字段结构必须与 en.ts 一致）
    selectLabel: "选择计算器",
    calculate: "计算",
    reset: "重置",
    formulaLabel: "公式",
    assumptionsLabel: "适用假设",
    exactValue: "数学计算值",
    integerReference: "整数参考值",
    integerReferenceNote:
      "显示值经过舍入。库存按整数单位计数时，向上取整可作为参考；若业务允许小数，应保留未舍入的计算值。",
    enterValues: "填写全部数值后点击「计算」。",
    errors: {
      required: "请输入数值。",
      notANumber: "请输入有效数字。",
      notInteger: "请输入整数。",
    },
    reasons: {
      demandMustBePositive: "年需求量必须大于零。",
      orderingCostMustBePositive: "每次订货成本必须大于零。",
      holdingCostMustBePositive: "单位年持有成本必须大于零。",
      serviceLevelMustBeNonNegative: "服务水平系数（Z）必须大于或等于零。",
      stdDevMustBeNonNegative: "需求标准差不能为负数。",
      leadTimeMustBeNonNegative: "提前期不能为负数。",
      valuesMustBeNonNegative: "提前期内需求与安全库存都必须大于或等于零。",
      cogsMustBeNonNegative: "销货成本（COGS）不能为负数。",
      averageInventoryMustBePositive: "平均库存必须大于零。",
      resultNotFinite: "当前输入无法得到可计算的结果。",
    },
    safetyStock: {
      serviceLevelReference: "参考服务水平",
    },
  },

  // 三种状态的中文文案（字段结构必须与 en.ts 一致）
  states: {
    loading: {
      title: "正在加载全球数据……",
      description: "正在获取最新的供应网络数据。",
    },
    empty: {
      title: "暂无数据。",
      description: "这里暂时没有可显示的内容。",
    },
    error: {
      title: "数据加载失败。",
      description: "出现了一点问题，请稍后再试。",
      retry: "重试",
    },
  },

  review: {
    conceptDetails: "概念详解",
    filters: "高级筛选", clear: "清除筛选", details: "完整供应链档案", concepts: "概念库", scor: "SCOR 流程", countries: "国家目录", ports: "港口索引", explore: "网络探索", countryScope: "地区筛选仅作用于国家目录。", allCompanies: "查看全部企业", learn: "打开计算器",
  },
  footer: {
    tagline: "全球供应网络智能平台",
    slogan: "探索世界如何流动",
    copyright: "JSTNEX。独立学生项目。",
    demoNote: "本站所示数字除特别说明外均为演示数据。",
  },
};

export default zh;
