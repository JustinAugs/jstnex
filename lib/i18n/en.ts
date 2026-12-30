/*
  en.ts — 英文文案字典（默认语言）

  这里只放「界面上给用户看的文字」（导航、按钮、区块标题等），
  业务数据（公司、工具、洞察的内容）放在 data/*.json 里，由 lib/data 加载。

  zh.ts 的字段结构必须和这里完全一致 —— TypeScript 会自动帮你检查，
  少写一个字段就会报错，不用担心漏翻。
*/
const en = {
  lookup: {
    follow: "Try “What about the US?”",
    askCountry: "Choose a country",
    askYear: "Choose a year",
    askMetric: "Choose a measure",
    useExports: "Use exports of goods and services",

    open: "Search",
    title: "Data & concepts",
    close: "Close search",
    question: "Type a question",
    submit: "Search",
    placeholder: "Ask a question",
    example: "Find EOQ",
    country: "Country",
    year: "Year",
    source: "Source and scope",
    checked: "Checked",
    compare: "Compare years",
    library: "View concept details",
    scope: "Imports and exports of goods and services in current USD for eight economies from {range}.",
    empty: "Enter a question or select a country and year.",
    license: "License",
    examples: "Try",
  },
  workshop: {
    inputs: "View baseline inputs",
    roles: "Explore by role",
    hint: "Select a model to filter companies. Select it again to clear the role.",
    save: "Save for comparison",
    remove: "Remove baseline",
    baseline: "Baseline",
    current: "Current",
    compare: "Change an input and calculate again to compare.",
    eoq: "Order size",
    safetyStock: "Reserve stock",
    reorderPoint: "Reorder threshold",
    inventoryTurnover: "Inventory turns",
    select: "Select a year on the chart",
    export: "Export value",
  },
  analytics: {
    outbound: "Exports",
    inbound: "Imports",
    both: "Exports vs imports",
    measure: "Trade measure",
    first: "Economy",
    second: "Compare with",
    scope: "Trade in goods and services for eight economies ({range}) at current US dollar prices. Values do not measure physical cargo volume.",

    mapNote: "City points locate economy profiles on two views. Coverage comes from the published dataset.",
    world: "Americas, Europe and South Asia",
    eastAsia: "East and Southeast Asia",
    mapUnavailable: "Map image unavailable. Use the directory links below.",
    mapOpen: "Open economy profile",
    mapPrompt: "Select a point to view coverage and open its profile.",
    mapCredit: "Map outlines and city points by Natural Earth",
    title: "Trade trends",
    back: "Back to country directory",
    trend: "Annual trend",
    selectYear: "Comparison year",
    comparison: "Economy comparison",
    chartUnit: "Chart scale in trillions of current US dollars",
    exact: "Exact annual values",
    tableCaption: "Calendar years · current US dollars · all available source decimal places",
    source: "Source and publication",
    upstream: "Upstream dataset update",
    batch: "Published batch",
    coverage: "Directory coverage",
    outside: "Economies outside the directory are outside this pilot.",
    covered: "Metric coverage",
    directoryOnly: "Profile only",
    empty: "No approved export observations are available.",
    entry: "Trade trends",
  },
  countryMetrics: {
    "title": "Macroeconomic context",
    "uncovered": "This dataset does not yet cover this economy. No export value is implied.",
    "scope": "Annual goods and services exports at current prices in US dollars. This national accounts measure is not physical freight volume or a supply-chain ranking.",
    "caption": "Calendar years {range} · USD, current prices · unscaled values, displayed to at most two decimal places",
    "year": "Year",
    "value": "Exports (USD)",
    "missing": "Not available",
    "source": "Source for these observations",
    "retrieved": "Retrieved on (UTC)",
    "checked": "Checked on",
    "license": "License and conditions",
    "terms": "World Bank additional terms"
},
  nav: {
    home: "Home",
    global: "Global",
    supplyChain: "Supply Chain",
    companies: "Companies",
    tools: "Tools",
    openMenu: "Toggle navigation menu",
  },

  language: {
    label: "Language",
  },

  hero: {
    cycle: {
      zoom: "See close-up",
      wide: "Full port",
      lift: "Lift from ship",
      transfer: "Move to quay",
      lower: "Set on trailer",
      release: "Release load",
      pickup: "Lift from trailer",
      return: "Move to ship",
      stow: "Stow aboard",
      play: "Resume motion",
      pause: "Pause motion",
      seek: "Scrub loading cycle",
    },
    titleTop: "Read the",
    titleBottom: "supply network",
    description: "Start at the port and explore how goods move between countries, companies and transport networks.",
    primaryCta: "Explore countries",
    secondaryCta: "Explore Supply Chain",
    views: { label: "Port views", harbor: "Port", quay: "Crane", lift: "Spreader" },
    harborCaption: "Port schematic: container ship, quay cranes and yard",
    illustrationCaption: "Global network illustration · Nodes and links are schematic",
    globe: {
      label: "Interactive global network illustration",
      hint: "Select a country on the network.",
      viewDetail: "View country",
      close: "Close",
    },
  },

  atlas: {
    search: "Find a country, code or port",
    reset: "Clear search and filters",
    scenes: {
      warehouse: "Warehouse loading bays", rail: "Rail freight", air: "Air cargo",
      harbor: "Port operations", transfer: "Transshipment", quay: "Quay cranes",
    },
    generic: "Illustrative model, not a specific facility",
    inspect: "Explore the lift",
    closer: "See the corner connection",
    overview: "Back to the full model",
    detail: "Detail of the spreader above a top corner fitting",
    parts: [
      { name: "Lifting sling", note: "Follow the dark line down to the lifting lug on the orange frame." },
      { name: "Spreader", note: "The orange frame spans the roof and aligns its four locks with the container corners." },
      { name: "Corner fitting", note: "The lock engages the fitting at the top of the post. The internal mechanism is hidden in this view." },
    ],
    countries: {
      title: "Transshipment in Singapore",
      description: "Cargo sometimes changes ships at a port. Explore Singapore’s profile to learn how a transshipment hub fits into regional cargo flows.",
      profile: "Read the Singapore profile",
      directory: "Browse the full country directory",
      oneProfile: "{count} profile",
      manyProfiles: "{count} profiles",
      caption: "Transshipment schematic: two vessels in the same terminal area",
    },
    shipping: {
      quay: {
        title: "From ship to terminal",
        description: "Quay cranes span the ship and quay, moving containers between the two.",
        caption: "Ship-to-quay schematic: a crane spans the vessel and quay",
      },
      lift: {
        title: "How the spreader grips",
        description: "The crane spreader locks into the top corner fittings so the container can be lifted and moved.",
        caption: "Lifting schematic: a spreader and the top of a container",
      },
      handoffs: "Cargo also moves through documentation, customs and inland transport handoffs.",
      unit: "One standard 20-foot container equals 1 TEU.",
      library: "Browse the supply chain library",
    },
    credit: "Original 3D models rendered in Blender for JSTNEX. Port and equipment scenes are schematic.",
  },

  snapshot: {
    eyebrow: "Global Snapshot",
    title: "Illustrative figures and site coverage",
    demoBadge: "Demo Data",
    coverageBadge: "Site coverage",
  },

  network: {
    eyebrow: "Global Network",
    title: "Three ways to see the world",
    description:
      "Explore country profiles, listed ports and supply chain knowledge.",
    explore: "Explore",
  },

  /*
    regions —— 大区显示名（Global 页与 Companies 页共用）。

    数据在 JSON 里存的是 "Asia" 这种英文值，由 lib/data 的 regionKey() 换算成这里的字段名。
    TASK 03 时它放在 global 段里；TASK 05 因为 Companies 页也要按大区筛选，
    把它提升为共享段 —— 同一个大区不能有两套翻译。
  */
  regions: {
    asia: "Asia",
    europe: "Europe",
    northAmerica: "North America",
  },

  global: {
    eyebrow: "Global network",
    title: "The network, country by country",
    description:
      "The economies that shape how goods move — their role in the network, the ports that serve as their gateways, and where each one is exposed.",
    demoBadge: "Demo Data",
    filterLabel: "Filter by region",
    filterAll: "All",
    countLabel: "countries",
    // 卡片底部的动作行：让「整张卡可点」这件事对触屏用户也可见（G-07）
    cardAction: "View profile",
    exploration: {
      "portsTitle": "Port directory",
      "portsNote": "Ports from our country profiles, grouped by country. This is a curated index, not a ranking or live traffic map.",
      "networkTitle": "Explore supply networks",
      "networkNote": "Browse company roles and supply chain concepts. These are directory entrances, not a verified relationship graph.",
      "companies": "Explore companies",
      "concepts": "Explore concepts"
},
    labels: {
      role: "Role in the network",
      ports: "Key ports",
      exports: "Main exports",
      strength: "Structural strength",
      risk: "Key vulnerability",
    },
    note: "Descriptions reflect general characteristics, not official statistics. Ports are listed by their common English names.",
  },

  /*
    countryDetail —— 国家详情页（TASK 06.12B）

    只有界面文字；国家的具体内容（角色 / 简介 / 港口 / 出口等）
    一律来自 data/countries.json，不在这里重复。
  */
  countryDetail: {
    // 动作 + 目标，链接文本本身就说明去向（G-04）
    back: "Back to country directory",
    note: "Descriptions reflect general characteristics, not official statistics. Ports are listed by their common English names.",
    labels: {
      ports: "Key ports",
      exports: "Main exports",
      strength: "Structural strength",
      risk: "Key vulnerability",
      source: "Source",
    },
  },

  /*
    supplyChain —— Supply Chain 页面（TASK 04）

    这里只放界面文字。概念的定义、意义、公式等内容一律放在
    data/concepts.json 里，不放字典 —— 字典管界面，数据文件管内容。
  */
  supplyChain: {
    eyebrow: "Supply chain",
    title: "How supply chains work.",
    description:
      "Concepts, processes and metrics — the mechanics behind how goods are sourced, made, moved and returned.",
    scor: {
      attribution: "SCOR DS belongs to the Association for Supply Chain Management (ASCM). These bilingual learning notes are not the official standard or an authorized translation.",
      original: "Original standard",
      guidance: "ASCM usage guidance",
      eyebrow: "SCOR digital standard",
      title: "Seven processes that cover every supply chain",
      description:
        "SCOR describes any supply chain as seven processes. Each concept below sits inside one of them.",
    },
    library: {
      eyebrow: "Concept library",
      title: "Concepts, one at a time",
      description:
        "Each entry answers four questions: what it is, why it matters, how it is measured, and which process it belongs to.",
      filterLabel: "Filter by topic",
      filterAll: "All",
      countLabel: "concepts",
    },
    labels: {
      topic: "Topic",
      level: "Level",
      definition: "Definition",
      whyItMatters: "Why it matters",
      metrics: "How it is measured",
      relatedCountries: "Related countries",
      scorProcess: "SCOR process",
      source: "Source",
    },
    levels: {
      fundamental: "Fundamental",
      intermediate: "Intermediate",
      advanced: "Advanced",
    },
    note: "Knowledge content is manually curated. Statistical data will be added when verified data sources are connected.",
  },

  insights: {
    eyebrow: "Supply Chain Insights",
    title: "Start with the fundamentals",
    description:
      "Short, practical explanations written for students — not textbook filler.",
    read: "Read",
  },

  /*
    companies —— 前三项（eyebrow / title / description）是首页 Companies 区块用的；
    下面 page / search / filters / industries / roles / labels / empty 是
    Companies 页面（TASK 05）用的界面文字。

    注意：企业本身的内容（简介、优势、风险）放在 data/companies.json，不放字典 ——
    字典管界面，数据文件管内容，这是本项目一直的规矩。
  */
  companies: {
    eyebrow: "Companies",
    title: "Global supply network companies",
    description:
      "Understood through their networks, assets and supply chain models.",

    page: {
      eyebrow: "Companies",
      title: "Who participates in global supply networks?",
      description:
        "Explore companies through their roles in global supply chains — by industry, region and supply chain role, not by size or ranking.",
      countLabel: "companies",
      note: "Company entries are qualitative supply chain observations. No revenue, market share, ranking or performance figures are shown.",
    },

    search: {
      label: "Search companies",
      placeholder: "Search companies...",
    },

    filters: {
      industry: "Industry",
      region: "Region",
      role: "Supply Chain Role",
      all: "All",
      filterByIndustry: "Filter by industry",
      filterByRegion: "Filter by region",
      filterByRole: "Filter by supply chain role",
    },

    // 行业显示名：数据里是 technology 这类稳定 id，中文模式下不能把它直接显示出来
    industries: {
      technology: "Technology",
      automotive: "Automotive",
      logistics: "Logistics",
      manufacturing: "Manufacturing",
      retail: "Retail",
      energy: "Energy",
      pharmaceuticals: "Pharmaceuticals",
      semiconductors: "Semiconductors",
    },

    /*
      供应链角色显示名。刻意没有「行业龙头 / 市场领先 / 最佳供应商」这类词 ——
      这一页讲角色，不做排名。
    */
    roles: {
      "brand-integrator": "Brand / System Integrator",
      manufacturer: "Manufacturer",
      supplier: "Supplier",
      "logistics-provider": "Logistics Provider",
      retailer: "Retailer",
      "technology-provider": "Technology Provider",
      "raw-material-energy": "Raw Material / Energy",
    },

    labels: {
      source: "Source",
      industry: "Industry",
      role: "Supply Chain Role",
      location: "Location",
      keyActivities: "Key Activities",
      strength: "Strength",
      risk: "Risk",
    },

    empty: {
      title: "No companies found.",
      description: "Try a different search term, or clear a filter.",
    },
  },

  tools: {
    eyebrow: "Tools",
    title: "Supply chain calculators",
    description: "Simple, transparent formulas with the reasoning shown.",
    open: "Open",
    disclaimer:
      "All calculators use simplified educational models, not enterprise forecasting systems.",

    /* ---------- TASK 06：计算器界面 ---------- */
    selectLabel: "Choose a calculator",
    calculate: "Calculate",
    reset: "Reset",
    formulaLabel: "Formula",
    assumptionsLabel: "Assumptions",
    exactValue: "Calculated value",
    integerReference: "Integer reference",
    integerReferenceNote:
      "Rounded up for reference when inventory is counted in whole units. Displayed values are rounded. If fractional units are allowed, retain the unrounded calculation.",
    enterValues: "Enter all values, then calculate.",
    errors: {
      required: "Enter a value.",
      notANumber: "Enter a valid number.",
      notInteger: "Enter a whole number.",
    },
    reasons: {
      demandMustBePositive: "Annual demand must be greater than zero.",
      orderingCostMustBePositive: "Ordering cost must be greater than zero.",
      holdingCostMustBePositive: "Holding cost must be greater than zero.",
      serviceLevelMustBeNonNegative:
        "The service level factor (Z) must be zero or greater.",
      stdDevMustBeNonNegative:
        "Demand standard deviation cannot be negative.",
      leadTimeMustBeNonNegative: "Lead time cannot be negative.",
      valuesMustBeNonNegative:
        "Demand during lead time and safety stock must be zero or greater.",
      cogsMustBeNonNegative: "COGS cannot be negative.",
      averageInventoryMustBePositive:
        "Average inventory must be greater than zero.",
      resultNotFinite: "The result cannot be computed with these inputs.",
    },
    safetyStock: {
      serviceLevelReference: "Reference service levels",
    },
  },

  /*
    states —— 三种「非正常 / 非内容」状态的统一文案。
    将来接数据库、Python API、爬虫之后，加载慢、查不到、接口报错都是常态，
    每个页面都要有一致的提示，不能各自发挥。
  */
  states: {
    loading: {
      title: "Loading global data...",
      description: "Fetching the latest supply network data.",
    },
    empty: {
      title: "No data available.",
      description: "There is nothing to show here yet.",
    },
    error: {
      title: "Unable to load data.",
      description: "Something went wrong. Please try again later.",
      retry: "Try again",
    },
  },

  review: {
    conceptDetails: "Concept details",
    filters: "Advanced filters", clear: "Clear filters", details: "Full supply chain profile", concepts: "Concept library", scor: "SCOR processes", countries: "Countries", ports: "Ports", explore: "Explore networks", countryScope: "Region filters apply to the country directory only.", allCompanies: "Browse all companies", learn: "Open the calculators",
  },
  footer: {
    tagline: "Global Supply Network Intelligence",
    slogan: "Mapping How The World Moves.",
    copyright: "JSTNEX. Independent student project.",
    demoNote:
      "Figures shown on this site are demo data unless stated otherwise.",
  },
};

export default en;
