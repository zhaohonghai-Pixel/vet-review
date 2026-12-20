/* 术语别名表（生物统计学）：原文里只出现别名/简称/中文写法时，也能划线并跳转到对应释义卡
   结构：sectionId -> { 规范术语名（必须与 EXPLANATIONS[id].terms[].t 完全一致）: [别名, ...] }
   只收录“在原文中确实出现且指向唯一”的别名；过于泛化的词不收 */
window.TERM_ALIASES = {
  "intro": {
    "生物统计学（Biostatistics）": [
      "生物统计",
      "Biostatistics"
    ],
    "总体（Population）": [
      "总体",
      "Population"
    ],
    "样本（Sample）": [
      "样本",
      "Sample"
    ],
    "参数（Parameter）": [
      "参数"
    ],
    "统计量（Statistic）": [
      "统计量"
    ],
    "随机误差（Random error）": [
      "随机误差",
      "Random error"
    ],
    "系统误差（Systematic error）": [
      "系统误差",
      "Systematic error"
    ],
    "准确性（Accuracy）": [
      "准确性",
      "Accuracy"
    ],
    "精确性（Precision）": [
      "精确性",
      "Precision"
    ]
  },
  "desc": {
    "算术平均数（Arithmetic mean）": [
      "算术平均数",
      "平均数",
      "均值"
    ],
    "中位数（Median）": [
      "中位数"
    ],
    "众数（Mode）": [
      "众数"
    ],
    "几何平均数（Geometric mean）": [
      "几何平均数"
    ],
    "极差（Range）": [
      "极差",
      "全距"
    ],
    "方差（Variance）": [
      "方差"
    ],
    "标准差（Standard deviation）": [
      "标准差"
    ],
    "变异系数（Coefficient of variation，CV）": [
      "变异系数",
      "CV"
    ],
    "自由度（Degree of freedom）": [
      "自由度"
    ],
    "离均差平方和（Sum of squares，SS）": [
      "离均差平方和",
      "平方和"
    ]
  },
  "prob": {
    "随机变量（Random variable）": [
      "随机变量"
    ],
    "概率函数（Probability function）": [
      "概率函数"
    ],
    "概率密度函数（Probability density function）": [
      "概率密度函数",
      "概率密度"
    ],
    "二项分布（Binomial distribution）": [
      "二项分布"
    ],
    "泊松分布（Poisson distribution）": [
      "泊松分布"
    ],
    "正态分布（Normal distribution）": [
      "正态分布"
    ],
    "标准正态分布（Standard normal distribution）": [
      "标准正态分布"
    ],
    "标准正态离差（u 值）": [
      "标准正态离差",
      "u 值",
      "u值"
    ]
  },
  "sampling": {
    "抽样分布（Sampling distribution）": [
      "抽样分布"
    ],
    "标准误（Standard error，SE）": [
      "标准误",
      "SE"
    ],
    "中心极限定理": [],
    "t 分布（t-distribution）": [
      "t 分布",
      "t分布"
    ],
    "χ² 分布（Chi-square distribution）": [
      "χ² 分布",
      "卡方分布",
      "χ²分布"
    ],
    "F 分布（F-distribution）": [
      "F 分布",
      "F分布"
    ],
    "参数估计（Parametric estimate）": [
      "参数估计"
    ],
    "点估计（Point estimate）": [
      "点估计"
    ],
    "区间估计（Interval estimate）": [
      "区间估计"
    ],
    "置信区间（Confidence interval）": [
      "置信区间"
    ],
    "置信度（置信水平）": [
      "置信度",
      "置信水平"
    ]
  },
  "hypoth": {
    "统计假设检验（Hypothesis test）": [
      "统计假设检验",
      "假设检验"
    ],
    "无效假设（Null hypothesis，H₀）": [
      "无效假设",
      "Null hypothesis"
    ],
    "备择假设（Alternative hypothesis，Hₐ）": [
      "备择假设"
    ],
    "显著性水平（Significant level，α）": [
      "显著性水平"
    ],
    "I 型错误（Type I error）": [
      "I 型错误",
      "Ⅰ型错误",
      "第一类错误"
    ],
    "II 型错误（Type II error）": [
      "II 型错误",
      "Ⅱ型错误",
      "第二类错误"
    ],
    "检验功效（Power of the test）": [
      "检验功效",
      "功效"
    ],
    "两尾检验（Two-tailed test）": [
      "两尾检验",
      "双侧检验"
    ],
    "一尾检验（One-tailed test）": [
      "一尾检验",
      "单侧检验"
    ]
  },
  "ttest": {
    "u 检验（u-test）": [
      "u 检验",
      "u检验"
    ],
    "t 检验（t-test）": [
      "t 检验",
      "t检验"
    ],
    "配对设计（Paired design）": [
      "配对设计"
    ],
    "成组数据（非配对设计）": [
      "成组数据",
      "非配对设计",
      "成组设计"
    ],
    "方差齐性检验（F 检验）": [
      "方差齐性检验",
      "F 检验",
      "F检验"
    ],
    "合并方差（Pooled variance，Sp²）": [
      "合并方差",
      "Sp²"
    ],
    "配对数据（Paired data）": [
      "配对数据"
    ],
    "百分率资料的假设检验": [
      "百分率资料"
    ]
  },
  "chisq": {
    "χ² 检验（Chi-square test）": [
      "χ² 检验",
      "χ²检验",
      "卡方检验"
    ],
    "适合性检验（Goodness of fit）": [
      "适合性检验",
      "适合性"
    ],
    "独立性检验（Independence test）": [
      "独立性检验",
      "独立性"
    ],
    "理论次数（Expected frequency，E）": [
      "理论次数",
      "期望次数"
    ],
    "连续性校正（Continuity correction）": [
      "连续性校正",
      "校正"
    ],
    "2×2 列联表": [
      "2×2列联表",
      "列联表"
    ],
    "自由度（χ² 检验）": [
      "自由度"
    ]
  },
  "anova1": {
    "方差分析（ANOVA）": [
      "方差分析",
      "ANOVA"
    ],
    "试验因素（Factor）": [
      "试验因素",
      "因素"
    ],
    "因素水平（Level）": [
      "因素水平"
    ],
    "处理（Treatment）": [
      "处理"
    ],
    "主效与互作": [
      "主效",
      "互作"
    ],
    "平方和（SS）与均方（MS）": [
      "平方和与均方",
      "平方和",
      "均方",
      "SS",
      "MS"
    ],
    "多重比较（Multiple comparison）": [
      "多重比较"
    ],
    "LSD 法（最小显著差数法）": [
      "LSD 法",
      "LSD法",
      "LSD",
      "最小显著差数法"
    ],
    "q 法（LSR 法）": [
      "q 法",
      "q法",
      "LSR 法",
      "LSR法",
      "LSR"
    ],
    "SSR 法（新复极差法）": [
      "SSR 法",
      "SSR法",
      "SSR",
      "新复极差法"
    ]
  },
  "anova2": {
    "两因素试验": [],
    "主效应（Main effect）": [
      "主效应"
    ],
    "交互作用（Interaction，A×B）": [
      "交互作用"
    ],
    "两因素无重复试验": [],
    "两因素有重复试验": []
  },
  "corr": {
    "相关分析（Correlation analysis）": [
      "相关分析"
    ],
    "回归分析（Regression analysis）": [
      "回归分析"
    ],
    "离均差乘积和（SP）": [
      "离均差乘积和",
      "乘积和",
      "SP"
    ],
    "相关系数（Correlation coefficient，r）": [
      "相关系数"
    ],
    "决定系数（Coefficient of determination，r²）": [
      "决定系数",
      "r²"
    ],
    "秩相关（Rank correlation）": [
      "秩相关",
      "等级相关"
    ],
    "回归系数（Regression coefficient，b）": [
      "回归系数"
    ],
    "回归截距（Intercept，a）": [
      "回归截距"
    ],
    "最小二乘法": [],
    "回归平方和与离回归平方和": [
      "回归平方和",
      "离回归平方和",
      "剩余平方和"
    ],
    "离回归标准误（估计标准误）": [
      "离回归标准误",
      "估计标准误"
    ]
  },
  "design1": {
    "试验设计（Experimental design）": [
      "试验设计"
    ],
    "试验指标（Response）": [
      "试验指标"
    ],
    "试验因素（Factor）": [
      "试验因素",
      "因素"
    ],
    "因素水平（Level）": [
      "因素水平"
    ],
    "处理（Treatment）": [
      "处理"
    ],
    "处理效应（Treatment effect）": [
      "处理效应"
    ],
    "重复（Replication）": [
      "重复"
    ],
    "随机化（Randomization）": [
      "随机化"
    ],
    "局部控制（Local control）": [
      "局部控制"
    ],
    "对照（Control）": [
      "对照"
    ],
    "空白对照（Blank control）": [
      "空白对照"
    ],
    "预试期（Preliminary period）": [
      "预试期"
    ],
    "试验方案（Experimental scheme）": [
      "试验方案"
    ]
  },
  "design2": {
    "完全随机设计（CRD）": [
      "完全随机设计",
      "CRD"
    ],
    "配对设计（Paired design）": [
      "配对设计"
    ],
    "随机区组设计（RBD）": [
      "随机区组设计",
      "随机区组",
      "RBD"
    ],
    "交叉设计（Crossover design）": [
      "交叉设计"
    ],
    "析因设计（Factorial design）": [
      "析因设计"
    ],
    "拉丁方设计（Latin square design）": [
      "拉丁方设计",
      "拉丁方"
    ],
    "正交试验设计（Orthogonal design）": [
      "正交试验设计",
      "正交设计"
    ],
    "随机抽样（Random sampling）": [
      "随机抽样"
    ]
  },
  "exam-biostat-2025": {
    "生物统计学": [
      "生物统计",
      "Biostatistics"
    ],
    "随机误差": [
      "Random error"
    ],
    "统计量": [],
    "标准正态分布": [],
    "假设检验": [],
    "I 型错误": [
      "Ⅰ型错误",
      "第一类错误"
    ],
    "置信区间": [],
    "独立性检验": [
      "独立性"
    ],
    "局部控制": [],
    "试验指标": []
  }
};
