/* 术语别名表（组织胚胎学）：原文里只出现别名/简称/英文缩写时，也能划线并跳转到对应释义卡
   结构：sectionId -> { 规范术语名（必须与 EXPLANATIONS[id].terms[].t 完全一致）: [别名, ...] }
   由 .workbuddy-ai/gen-histo-aliases.js 生成，只收录“在原文中确实出现且指向唯一”的别名 */
window.TERM_ALIASES = {
  "intro": {
    "组织学（Histology）": [
      "组织学",
      "Histology"
    ],
    "胚胎学（Embryology）": [
      "胚胎学",
      "Embryology"
    ],
    "H&E 染色（H&E staining）": [
      "H&E 染色",
      "苏木精-伊红染色"
    ],
    "嗜酸性（Acidophil）": [
      "嗜酸性"
    ],
    "嗜碱性（Basophil）": [
      "嗜碱性"
    ],
    "石蜡切片（Paraffin section）": [
      "石蜡切片"
    ],
    "透射电镜（TEM）": [
      "透射电镜",
      "TEM"
    ],
    "扫描电镜（SEM）": [
      "扫描电镜",
      "SEM"
    ],
    "免疫组织化学（Immunohistochemistry）": [
      "免疫组织化学"
    ],
    "原位杂交（In situ hybridization）": [
      "原位杂交"
    ]
  },
  "cell": {
    "单位膜（Unit membrane）": [
      "单位膜"
    ],
    "液态镶嵌模型（Fluid mosaic model）": [
      "液态镶嵌模型"
    ],
    "粗面内质网（RER）": [
      "RER"
    ],
    "滑面内质网（SER）": [
      "SER"
    ],
    "高尔基复合体（Golgi complex）": [
      "高尔基复合体"
    ],
    "溶酶体（Lysosome）": [
      "溶酶体"
    ],
    "过氧化物酶体（Peroxisome）": [
      "过氧化物酶体"
    ],
    "线粒体（Mitochondria）": [
      "线粒体"
    ],
    "染色质与染色体（Chromatin and chromosome）": [
      "染色质",
      "染色体"
    ],
    "核仁（Nucleolus）": [
      "核仁"
    ],
    "细胞骨架（Cytoskeleton）": [
      "细胞骨架"
    ],
    "细胞分化（Cell differentiation）": [
      "细胞分化"
    ]
  },
  "epit": {
    "上皮组织（Epithelial tissue）": [
      "上皮组织"
    ],
    "内皮（Endothelium）": [
      "内皮"
    ],
    "间皮（Mesothelium）": [
      "间皮"
    ],
    "微绒毛（Microvillus）": [
      "微绒毛"
    ],
    "纤毛（Cilium）": [
      "纤毛"
    ],
    "紧密连接（Tight junction）": [
      "紧密连接"
    ],
    "桥粒（Desmosome）": [
      "桥粒"
    ],
    "缝隙连接（Gap junction）": [
      "缝隙连接"
    ],
    "基膜（Basement membrane）": [
      "基膜"
    ],
    "连接复合体（Junctional complex）": [
      "连接复合体"
    ],
    "变移上皮（Transitional epithelium）": [
      "变移上皮"
    ],
    "杯状细胞（Goblet cell）": [
      "杯状细胞"
    ]
  },
  "ct": {
    "疏松结缔组织（Loose connective tissue）": [
      "疏松结缔组织"
    ],
    "胶原纤维（Collagenous fiber）": [
      "胶原纤维"
    ],
    "弹性纤维（Elastic fiber）": [
      "弹性纤维"
    ],
    "网状纤维（Reticular fiber）": [
      "网状纤维"
    ],
    "成纤维细胞（Fibroblast）": [
      "成纤维细胞"
    ],
    "巨噬细胞（Macrophage）": [
      "巨噬细胞"
    ],
    "浆细胞（Plasma cell）": [
      "浆细胞"
    ],
    "肥大细胞（Mast cell）": [
      "肥大细胞"
    ],
    "基质（Ground substance）": [
      "基质"
    ],
    "致密结缔组织（Dense connective tissue）": [
      "致密结缔组织"
    ],
    "网状组织（Reticular tissue）": [
      "网状组织"
    ],
    "脂肪组织（Adipose tissue）": [
      "脂肪组织"
    ]
  },
  "cartbone": {
    "软骨陷窝（Cartilage lacuna）": [
      "软骨陷窝"
    ],
    "透明软骨（Hyaline cartilage）": [
      "透明软骨"
    ],
    "纤维软骨（Fibrocartilage）": [
      "纤维软骨"
    ],
    "弹性软骨（Elastic cartilage）": [
      "弹性软骨"
    ],
    "骨单位（Osteon）": [
      "骨单位"
    ],
    "骨板（Bone lamella）": [
      "骨板"
    ],
    "骨陷窝与骨小管（Bone lacuna and canaliculus）": [
      "骨陷窝",
      "骨小管"
    ],
    "间骨板（Interstitial lamella）": [
      "间骨板"
    ],
    "骨膜（Periosteum）": [
      "骨膜"
    ],
    "膜内成骨（Intramembranous ossification）": [
      "膜内成骨"
    ],
    "软骨内成骨（Endochondral ossification）": [
      "软骨内成骨"
    ]
  },
  "blood": {
    "红细胞（Erythrocyte）": [
      "红细胞"
    ],
    "中性粒细胞（Neutrophil）": [
      "中性粒细胞"
    ],
    "嗜酸性粒细胞（Eosinophil）": [
      "嗜酸性粒细胞"
    ],
    "嗜碱性粒细胞（Basophil）": [
      "嗜碱性粒细胞"
    ],
    "单核细胞（Monocyte）": [
      "单核细胞"
    ],
    "淋巴细胞（Lymphocyte）": [
      "淋巴细胞"
    ],
    "血小板（Platelet）": [
      "血小板"
    ],
    "血浆（Plasma）": [
      "血浆"
    ],
    "巨核细胞（Megakaryocyte）": [
      "巨核细胞"
    ]
  },
  "muscle": {
    "肌纤维（Muscle fiber）": [
      "肌纤维"
    ],
    "肌原纤维（Myofibril）": [
      "肌原纤维"
    ],
    "肌节（Sarcomere）": [
      "肌节"
    ],
    "粗肌丝与细肌丝（Thick and thin filaments）": [
      "粗肌丝",
      "细肌丝"
    ],
    "横小管（Transverse tubule）": [
      "横小管"
    ],
    "肌浆网（Sarcoplasmic reticulum）": [
      "肌浆网"
    ],
    "三联体（Triad）": [
      "三联体"
    ],
    "二联体（Dyad）": [
      "二联体"
    ],
    "闰盘（Intercalated disc）": [
      "闰盘"
    ],
    "密斑与密体（Dense plaque and dense body）": [
      "密斑",
      "密体"
    ]
  },
  "nerve": {
    "神经元（Neuron）": [
      "神经元"
    ],
    "尼氏体（Nissl body）": [
      "尼氏体"
    ],
    "神经原纤维（Neurofibril）": [
      "神经原纤维"
    ],
    "树突（Dendrite）": [
      "树突"
    ],
    "轴突（Axon）": [
      "轴突"
    ],
    "突触（Synapse）": [
      "突触"
    ],
    "神经胶质细胞（Neuroglial cell）": [
      "神经胶质细胞"
    ],
    "有髓神经纤维（Myelinated nerve fiber）": [
      "有髓神经纤维"
    ],
    "郎飞结（Node of Ranvier）": [
      "郎飞结"
    ],
    "运动终板（Motor end plate）": [
      "运动终板"
    ],
    "触觉小体（Meissner corpuscle）": [
      "触觉小体"
    ],
    "环层小体（Pacinian corpuscle）": [
      "环层小体"
    ],
    "肌梭（Muscle spindle）": [
      "肌梭"
    ]
  },
  "ns": {
    "大脑皮质（Cerebral cortex）": [
      "大脑皮质"
    ],
    "锥体细胞（Pyramidal cell）": [
      "锥体细胞"
    ],
    "小脑皮质（Cerebellar cortex）": [
      "小脑皮质"
    ],
    "普肯野细胞（Purkinje cell）": [
      "普肯野细胞"
    ],
    "颗粒细胞与平行纤维（Granule cell and parallel fiber）": [
      "颗粒细胞",
      "平行纤维"
    ],
    "脑脊神经节（Craniospinal ganglion）": [
      "脑脊神经节"
    ],
    "自主神经节（Autonomic ganglion）": [
      "自主神经节"
    ],
    "血脑屏障（Blood-brain barrier）": [
      "血脑屏障"
    ],
    "卫星细胞（Satellite cell）": [
      "卫星细胞"
    ]
  },
  "circ": {
    "心内膜（Endocardium）": [
      "心内膜"
    ],
    "浦肯野纤维（Purkinje fiber）": [
      "浦肯野纤维"
    ],
    "起搏细胞（Pacemaker cell）": [
      "起搏细胞"
    ],
    "大动脉（弹性动脉）": [
      "大动脉",
      "弹性动脉"
    ],
    "中动脉（肌性动脉）": [
      "中动脉",
      "肌性动脉"
    ],
    "微动脉（Arteriole）": [
      "微动脉"
    ],
    "静脉瓣（Venous valve）": [
      "静脉瓣"
    ],
    "连续毛细血管（Continuous capillary）": [
      "连续毛细血管"
    ],
    "有孔毛细血管（Fenestrated capillary）": [
      "有孔毛细血管"
    ],
    "血窦（Sinusoid）": [
      "血窦"
    ],
    "微循环（Microcirculation）": [
      "微循环"
    ],
    "周细胞（Pericyte）": [
      "周细胞"
    ]
  },
  "immune": {
    "淋巴小结（Lymphoid nodule）": [
      "淋巴小结"
    ],
    "生发中心（Germinal center）": [
      "生发中心"
    ],
    "弥散淋巴组织（Diffuse lymphoid tissue）": [
      "弥散淋巴组织"
    ],
    "毛细血管后微静脉（高内皮微静脉）": [
      "毛细血管后微静脉",
      "高内皮微静脉"
    ],
    "胸腺小体（Thymic corpuscle）": [
      "胸腺小体"
    ],
    "血-胸腺屏障（Blood-thymus barrier）": [
      "血-胸腺屏障"
    ],
    "淋巴结（Lymph node）": [
      "淋巴结"
    ],
    "副皮质区（Paracortex zone）": [
      "副皮质区"
    ],
    "白髓（White pulp）": [
      "白髓"
    ],
    "红髓（Red pulp）": [
      "红髓"
    ],
    "单核吞噬细胞系统（Mononuclear phagocyte system）": [
      "单核吞噬细胞系统"
    ],
    "淋巴细胞再循环（Lymphocyte recirculation）": [
      "淋巴细胞再循环"
    ],
    "腔上囊（Bursa of Fabricius）": [
      "腔上囊"
    ]
  },
  "endo": {
    "激素（Hormone）": [
      "激素"
    ],
    "靶细胞（Target cell）": [
      "靶细胞"
    ],
    "旁分泌（Paracrine）": [
      "旁分泌"
    ],
    "腺垂体（Adenohypophysis）": [
      "腺垂体"
    ],
    "神经垂体（Neurohypophysis）": [
      "神经垂体"
    ],
    "赫令体（Herring body）": [
      "赫令体"
    ],
    "嗜铬细胞（Chromaffin cell）": [
      "嗜铬细胞"
    ],
    "甲状腺滤泡（Thyroid follicle）": [
      "甲状腺滤泡"
    ],
    "滤泡旁细胞（Parafollicular cell）": [
      "滤泡旁细胞"
    ],
    "甲状旁腺主细胞（Chief cell）": [
      "主细胞"
    ]
  },
  "digest1": {
    "胃小凹（Gastric pit）": [
      "胃小凹"
    ],
    "胃底腺（Fundic gland）": [
      "胃底腺"
    ],
    "主细胞（Chief cell）": [
      "主细胞"
    ],
    "壁细胞（Parietal cell）": [
      "壁细胞"
    ],
    "黏液-碳酸氢盐屏障（Mucus-bicarbonate barrier）": [
      "黏液-碳酸氢盐屏障"
    ],
    "小肠绒毛（Intestinal villus）": [
      "小肠绒毛",
      "绒毛"
    ],
    "中央乳糜管（Central lacteal）": [
      "中央乳糜管"
    ],
    "纹状缘（Striated border）": [
      "纹状缘"
    ],
    "潘氏细胞（Paneth cell）": [
      "潘氏细胞"
    ],
    "小肠腺（Intestinal gland）": [
      "小肠腺"
    ],
    "十二指肠腺（Duodenal gland）": [
      "十二指肠腺"
    ],
    "皱襞（Plica）": [
      "皱襞"
    ],
    "复室胃（Compound stomach）": [
      "复室胃"
    ]
  },
  "digest2": {
    "浆液性腺泡（Serous acinus）": [
      "浆液性腺泡"
    ],
    "粘液性腺泡（Mucous acinus）": [
      "粘液性腺泡"
    ],
    "闰管（Intercalated duct）": [
      "闰管"
    ],
    "纹状管（Striated duct）": [
      "纹状管"
    ],
    "泡心细胞（Centroacinar cell）": [
      "泡心细胞"
    ],
    "胰岛（Pancreatic islet）": [
      "胰岛"
    ],
    "肝小叶（Hepatic lobule）": [
      "肝小叶"
    ],
    "肝血窦（Hepatic sinusoid）": [
      "肝血窦"
    ],
    "窦周隙（Perisinusoidal space）": [
      "窦周隙"
    ],
    "胆小管（Bile canaliculi）": [
      "胆小管"
    ],
    "肝门管区（Portal area）": [
      "肝门管区",
      "门管区"
    ],
    "门三联管（Portal triad）": [
      "门三联管"
    ],
    "门管小叶（Portal lobule）": [
      "门管小叶"
    ],
    "肝腺泡（Liver acinus）": [
      "肝腺泡"
    ]
  },
  "resp": {
    "细支气管（Bronchiole）": [
      "细支气管"
    ],
    "终末细支气管（Terminal bronchiole）": [
      "终末细支气管"
    ],
    "呼吸性细支气管（Respiratory bronchiole）": [
      "呼吸性细支气管"
    ],
    "肺泡管（Alveolar duct）": [
      "肺泡管"
    ],
    "肺泡囊（Alveolar sac）": [
      "肺泡囊"
    ],
    "肺泡（Alveolus）": [
      "肺泡"
    ],
    "Ⅰ型肺泡细胞（Type I alveolar cell）": [
      "Ⅰ型肺泡细胞"
    ],
    "Ⅱ型肺泡细胞（Type II alveolar cell）": [
      "Ⅱ型肺泡细胞"
    ],
    "肺泡隔（Alveolar septum）": [
      "肺泡隔"
    ],
    "肺巨噬细胞与尘细胞（Pulmonary macrophage and dust cell）": [
      "肺巨噬细胞",
      "尘细胞"
    ],
    "肺泡孔（Alveolar pore）": [
      "肺泡孔"
    ],
    "气血屏障（Blood-air barrier）": [
      "气血屏障"
    ]
  },
  "urinary": {
    "肾单位（Nephron）": [
      "肾单位"
    ],
    "肾小体（Renal corpuscle）": [
      "肾小体"
    ],
    "血管球（Glomerulus）": [
      "血管球",
      "肾小球"
    ],
    "肾小囊（Bowman capsule）": [
      "肾小囊"
    ],
    "足细胞（Podocyte）": [
      "足细胞"
    ],
    "滤过屏障（Filtration barrier）": [
      "滤过屏障"
    ],
    "近曲小管（Proximal convoluted tubule）": [
      "近曲小管"
    ],
    "远曲小管（Distal convoluted tubule）": [
      "远曲小管"
    ],
    "髓放线（Medullary ray）": [
      "髓放线"
    ],
    "集合管（Collecting duct）": [
      "集合管"
    ],
    "球旁复合体（Juxtaglomerular complex）": [
      "球旁复合体"
    ],
    "球旁细胞（Juxtaglomerular cell）": [
      "球旁细胞"
    ],
    "致密斑（Macula densa）": [
      "致密斑"
    ],
    "球外系膜细胞（Extraglomerular mesangial cell）": [
      "球外系膜细胞"
    ]
  },
  "male": {
    "生精小管（曲精小管）": [
      "生精小管",
      "曲精小管"
    ],
    "支持细胞（Sertoli 细胞）": [
      "支持细胞",
      "Sertoli 细胞"
    ],
    "睾丸间质细胞（Leydig 细胞）": [
      "睾丸间质细胞",
      "Leydig 细胞",
      "间质细胞"
    ]
  },
  "female": {
    "输卵管壶腹部": [
      "壶腹部"
    ]
  },
  "embryo": {
    "精子获能": [
      "获能"
    ],
    "囊胚（胚泡）": [
      "囊胚",
      "胚泡"
    ],
    "植入（着床）": [
      "植入",
      "着床"
    ],
    "原肠胚形成": [
      "原肠胚"
    ]
  },
  "lab": {},
  "exam-histo-2025": {
    "囊胚（胚泡）": [
      "囊胚"
    ]
  },
  "exam-histo-2019": {}
};
