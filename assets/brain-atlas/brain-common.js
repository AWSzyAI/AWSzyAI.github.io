/**
 * Shared neuroanatomy alias dictionary, lobe color grouping, scene recipes,
 * and cross-page state synchronization between brain-atlas.html (3D) and brain-slices.html (2D 1x3).
 */

export const SYNC_STORAGE_KEY = 'szy_5t_brain_sync_v1';

export const REGION_ALIASES = [
  ['isthmuscingulate', '压后皮层 rsc retrosplenial ba29 ba30 扣带峡部 扣带回 cingulate 场景建设 dmn dmn-p'],
  ['posteriorcingulate', '后扣带皮层 后扣带回 扣带回 pcc cingulate ba23 ba31 默认模式网络 dmn dmn-p'],
  ['precuneus', '楔前叶 顶叶 parietal ba7 图式记忆 全局视角 默认模式网络 dmn dmn-p'],
  ['medialorbitofrontal', '腹内侧前额叶 额叶 frontal vmpfc 喙内侧前额叶 rmpfc mpfc ba10 ba11 自我评价 价值中心 内侧眶额叶 dmn dmn-a'],
  ['lateralorbitofrontal', '外侧眶额叶 额叶 frontal lofc ofc ba47 逆转学习 眶额叶'],
  ['rostralanteriorcingulate', '吻侧前扣带回 扣带回 cingulate 膝下扣带回 racc sgacc pgacc acc ba24 ba25 ba32 前扣带回 dmn dmn-a'],
  ['caudalanteriorcingulate', '背侧前扣带回 扣带回 cingulate dacc mcc acc ba24 ba32 突显网络 sn 定向注意力'],
  ['superiorfrontal', '背内侧前额叶 额叶 frontal dmpfc mpfc 额上回内侧 额上后回 psfg sma 辅助运动区 ba8 ba9 ba10 dmn dmn-a'],
  ['rostralmiddlefrontal', '背外侧前额叶 额叶 frontal dlpfc ba46 ba9 ba10 中央执行网络 额顶网络 cen fpn'],
  ['caudalmiddlefrontal', '背外侧前额叶 额叶 frontal dlpfc fef 额叶眼动区 ba6 ba8 ba9 cen fpn'],
  ['parsopercularis', '腹外侧前额叶 额叶 frontal vlpfc broca 布罗卡区 ba44 额下回 抑制性动作控制'],
  ['parstriangularis', '腹外侧前额叶 额叶 frontal vlpfc broca 布罗卡区 ba45 额下回'],
  ['parsorbitalis', '腹外侧前额叶 额叶 frontal vlpfc ba47 额下回'],
  ['paracentral', '中央旁小叶 额叶 frontal 运动 体感'],
  ['inferiorparietal', '角回 顶叶 parietal ag 顶下小叶 ipl ba39 ba40 情景模拟 情景记忆 额顶网络 fpn cen dmn dmn-p'],
  ['supramarginal', '缘上回 顶叶 parietal smg 顶下小叶 ipl ba40 wernicke 韦尼克区'],
  ['superiorparietal', '后顶叶区 顶叶 parietal ppc 顶上小叶 spl ba7 中央执行网络 cen fpn'],
  ['insula', '脑岛 岛叶 前脑岛 后脑岛 aic pi insula 突显网络 sn 痛觉 内感受'],
  ['hippocampus', '海马 前海马 后海马 ahc dhp mtl 内侧颞叶 papez dmn dmn-v 记忆'],
  ['parahippocampal', '海马旁回 颞叶 temporal 海马旁皮质 phc mtl 内侧颞叶 dmn dmn-v 场景'],
  ['entorhinal', '内嗅皮层 颞叶 temporal ec prc 嗅周皮质 mtl 内侧颞叶 网格细胞 dmn dmn-v'],
  ['amygdala', '杏仁核 基底外侧杏仁核 bla 中央杏仁核 cea 恐惧 情绪 边缘系统'],
  ['accumbens', '伏隔核 nac 腹侧纹状体 纹状体 基底节 basal ganglia striatum 奖赏中心 多巴胺'],
  ['caudate', '尾状核 dc 背侧纹状体 纹状体 基底节 basal ganglia striatum'],
  ['putamen', '壳核 豆状核 lentiform dcp 背侧纹状体 纹状体 基底节 basal ganglia striatum'],
  ['pallidum', '苍白球 豆状核 lentiform gp gpe gpi 基底节 basal ganglia'],
  ['thalamus', '丘脑 感觉中继站 间脑 diencephalon'],
  ['precentral', '初级运动皮层 额叶 frontal m1 中央前回 ba4 躯体运动网络 smn'],
  ['postcentral', '初级体感皮层 顶叶 parietal s1 躯体感觉皮层 中央后回 ba1 ba2 ba3 躯体运动网络 smn'],
  ['pericalcarine', '初级视觉皮层 枕叶 occipital v1 距状沟 纹状皮层 ba17 视觉网络'],
  ['cuneus', '楔叶 枕叶 occipital v2 v3 视觉皮层 ba18 ba19'],
  ['lingual', '舌回 枕叶 occipital lg 视觉皮层 ba18 ba19'],
  ['lateraloccipital', '外侧枕叶 枕叶 occipital 视觉皮层'],
  ['fusiform', '梭状回 颞叶 temporal ffa 面孔识别区 ba37'],
  ['transversetemporal', '初级听觉皮层 颞叶 temporal a1 颞横回 heschl ba41 ba42'],
  ['superiortemporal', '颞上回 颞叶 temporal stg wernicke 韦尼克区 ba22 听觉语言'],
  ['middletemporal', '颞中回 颞叶 temporal mtg ba21 语义记忆'],
  ['inferiortemporal', '颞下回 颞叶 temporal itg ba20 物体识别'],
  ['temporalpole', '颞极 颞叶 temporal tp ba38 语义记忆 概念表征'],
  ['pineal', '松果体 褪黑素 昼夜节律 epiphysis'],
  ['pituitary', '垂体 垂体柄 脑垂体 hypophysis 内分泌'],
  ['hypothalamus', '下丘脑 体温 睡眠 节律 自主神经'],
  ['mammillary', '乳头体 papez 记忆环路'],
  ['fornix', '穹窿 前连合 前联合 papez 海马输出'],
  ['scn', '视交叉上核 scn 生物钟 主起搏器'],
  ['lgn', '外侧膝状体 外膝体 lgn 视觉中继'],
  ['mgn', '内侧膝状体 内膝体 mgn 听觉中继'],
  ['vta', '腹侧被盖区 vta 多巴胺 奖赏通路'],
  ['gi', '巨细胞网状核 gi 脑干 延髓 运动起始'],
  ['retina', '视网膜 间脑发生 视觉通路'],
  ['eyeball', '眼球 玻璃体 眼睛'],
  ['optic', '视神经 视交叉 视束 视觉通路'],
  ['brain-stem', '脑干 中脑 脑桥 延髓 brainstem'],
  ['cerebellum', '小脑 运动协调 cerebellum'],
  ['cc_', '胼胝体 左右半球连合纤维 corpus callosum'],
  ['cerebral-white-matter', '大脑白质 白质 white matter'],
  ['ventricle', '脑室 侧脑室 第三脑室 第四脑室 脑脊液 csf'],
];

export function getRegionAliases(item) {
  const key = ((item.en || '') + ' ' + (item.cn || '')).toLowerCase();
  const hits = [];
  for (const [k, al] of REGION_ALIASES) {
    if (key.includes(k)) hits.push(al);
  }
  if (item.hemi === 'L') hits.push('左 left lh');
  if (item.hemi === 'R') hits.push('右 right rh');
  return hits.join(' ');
}

/**
 * Classic 2D MRI atlas macro-anatomical groups (for "大叶/经典配色" mode,
 * matching standard radiology 2D brain anatomy diagrams).
 */
export const LOBE_GROUPS = {
  frontal:      { cn: '额叶',       en: 'Frontal',       color: '#F59E0B' },
  cingulate:    { cn: '扣带回',     en: 'Cingulate',     color: '#F43F5E' },
  parietal:     { cn: '顶叶',       en: 'Parietal',      color: '#38BDF8' },
  temporal:     { cn: '颞叶',       en: 'Temporal',      color: '#A855F7' },
  occipital:    { cn: '枕叶',       en: 'Occipital',     color: '#EC4899' },
  insula:       { cn: '岛叶',       en: 'Insula',        color: '#14B8A6' },
  caudate:      { cn: '尾状核',     en: 'Caudate',       color: '#22D3EE' },
  lentiform:    { cn: '豆状核',     en: 'Lentiform',     color: '#84CC16' },
  accumbens:    { cn: '伏隔核',     en: 'NAc',           color: '#C084FC' },
  thalamus:     { cn: '丘脑',       en: 'Thalamus',      color: '#10B981' },
  hippocampus:  { cn: '海马',       en: 'Hippocampus',   color: '#FB923C' },
  amygdala:     { cn: '杏仁核',     en: 'Amygdala',      color: '#EF4444' },
  diencephalon: { cn: '间脑/视路',  en: 'Diencephalon',  color: '#FACC15' },
  wm:           { cn: '白质/胼胝体', en: 'White Matter',  color: '#94A3B8' },
  cerebellum:   { cn: '小脑',       en: 'Cerebellum',    color: '#6366F1' },
  brainstem:    { cn: '脑干',       en: 'Brainstem',     color: '#64748B' },
  ventricles:   { cn: '脑室',       en: 'Ventricles',    color: '#3B82F6' },
};

export function getLobeGroupKey(item) {
  const en = (item.en || '').toLowerCase();
  const br = item.branch || '';
  if (en.includes('insula')) return 'insula';
  if (en.includes('cingulate')) return 'cingulate';
  if (br === 'telencephalon.ctx_frontal') return 'frontal';
  if (br === 'telencephalon.ctx_parietal') return 'parietal';
  if (br === 'telencephalon.ctx_temporal') return 'temporal';
  if (br === 'telencephalon.ctx_occipital') return 'occipital';
  if (en.includes('caudate')) return 'caudate';
  if (en.includes('putamen') || en.includes('pallidum')) return 'lentiform';
  if (en.includes('accumbens')) return 'accumbens';
  if (en.includes('thalamus')) return 'thalamus';
  if (en.includes('hippocampus')) return 'hippocampus';
  if (en.includes('amygdala')) return 'amygdala';
  if (br === 'telencephalon.wm') return 'wm';
  if (br.startsWith('diencephalon')) return 'diencephalon';
  if (br === 'hindbrain.cerebellum') return 'cerebellum';
  if (br === 'hindbrain.brainstem') return 'brainstem';
  if (br.startsWith('ventricles')) return 'ventricles';
  return 'diencephalon';
}

export function getShortCn(item) {
  let s = item.cn || item.en || '';
  s = s.replace(/\s*[（(][^）)]*[）)]\s*/g, '').trim();
  return s || item.cn;
}

export function getShortEn(item) {
  let en = item.en || '';
  if (en.startsWith('ctx-lh-')) return 'L ' + en.slice(7);
  if (en.startsWith('ctx-rh-')) return 'R ' + en.slice(7);
  if (en.startsWith('Left-')) return 'L ' + en.slice(5);
  if (en.startsWith('Right-')) return 'R ' + en.slice(6);
  const dotIdx = en.indexOf('·');
  if (dotIdx > 0) return en.slice(0, dotIdx).trim();
  const parenIdx = en.indexOf('(');
  if (parenIdx > 0) return en.slice(0, parenIdx).trim();
  return en;
}

export function formatSliceLabel(item, lang = 'cn') {
  const cn = getShortCn(item);
  const en = getShortEn(item);
  if (lang === 'en') return en;
  if (lang === 'bi') {
    if (!en || cn.toLowerCase().includes(en.toLowerCase())) return cn;
    return `${cn} · ${en}`;
  }
  return cn;
}

export const BUILTIN_RECIPES = {
  classic_atlas: {
    name: '经典 2D 解剖全览（脑叶 × 基底节 × 丘脑 × 岛叶）',
    colorMode: 'lobe',
    slices: { ras: [0, 4, 2] },
    preset: 'classic_2d',
  },
  deep_nuclei: {
    name: '深核 + 微核团（丘脑 / 基底节 / 海马 / 杏仁核 / 松果体）',
    colorMode: 'region',
    slices: { ras: [-10, 6, -4] },
    preset: 'deep',
  },
  dmn_midline: {
    name: 'DMN 中缝认脸 · 右半球内侧面',
    colorMode: 'region',
    slices: { ras: [6, -18, 18] },
    camera: { pos: [-230, 5, 16], target: [0, 0, 0] },
    shell: { visible: true, opacity: 0.10 },
    regions: [
      { match: 'ctx-rh-precuneus', color: '#06B6D4', opacity: 0.98 },
      { match: 'ctx-rh-posteriorcingulate', color: '#F43F5E', opacity: 0.98 },
      { match: 'ctx-rh-isthmuscingulate', color: '#A855F7', opacity: 0.98 },
      { match: 'ctx-rh-medialorbitofrontal', color: '#F59E0B', opacity: 0.98 },
      { match: 'ctx-rh-rostralanteriorcingulate', color: '#FB923C', opacity: 0.98 },
      { match: 'ctx-rh-superiorfrontal', color: '#60A5FA', opacity: 0.30 },
      { match: 'Right-Hippocampus', color: '#10B981', opacity: 0.96 },
      { match: 'Right-Amygdala', color: '#EF4444', opacity: 0.98 },
    ],
  },
  dmn_3sub: {
    name: 'DMN 三大功能子系统（DMN-A / DMN-P / DMN-V）',
    colorMode: 'region',
    slices: { ras: [0, -14, 10] },
    camera: { pos: [-235, 12, 35], target: [0, 0, 0] },
    shell: { visible: true, opacity: 0.12 },
    regions: [
      { match: 'ctx-lh-medialorbitofrontal', color: '#F59E0B', opacity: 0.95 },
      { match: 'ctx-rh-medialorbitofrontal', color: '#F59E0B', opacity: 0.95 },
      { match: 'ctx-lh-rostralanteriorcingulate', color: '#F59E0B', opacity: 0.95 },
      { match: 'ctx-rh-rostralanteriorcingulate', color: '#F59E0B', opacity: 0.95 },
      { match: 'ctx-lh-posteriorcingulate', color: '#F43F5E', opacity: 0.96 },
      { match: 'ctx-rh-posteriorcingulate', color: '#F43F5E', opacity: 0.96 },
      { match: 'ctx-lh-precuneus', color: '#F43F5E', opacity: 0.94 },
      { match: 'ctx-rh-precuneus', color: '#F43F5E', opacity: 0.94 },
      { match: 'ctx-lh-isthmuscingulate', color: '#F43F5E', opacity: 0.94 },
      { match: 'ctx-rh-isthmuscingulate', color: '#F43F5E', opacity: 0.94 },
      { match: 'ctx-lh-inferiorparietal', color: '#F43F5E', opacity: 0.86 },
      { match: 'ctx-rh-inferiorparietal', color: '#F43F5E', opacity: 0.86 },
      { match: 'Left-Hippocampus', color: '#10B981', opacity: 0.96 },
      { match: 'Right-Hippocampus', color: '#10B981', opacity: 0.96 },
      { match: 'ctx-lh-parahippocampal', color: '#10B981', opacity: 0.94 },
      { match: 'ctx-rh-parahippocampal', color: '#10B981', opacity: 0.94 },
      { match: 'ctx-lh-entorhinal', color: '#10B981', opacity: 0.96 },
      { match: 'ctx-rh-entorhinal', color: '#10B981', opacity: 0.96 },
    ],
  },
  triple_net: {
    name: '三网络模型（DMN 暖金 · SN 翡翠绿 · CEN 电光蓝）',
    colorMode: 'region',
    slices: { ras: [0, 8, 12] },
    camera: { pos: [0, -140, 235], target: [0, 0, 0] },
    shell: { visible: true, opacity: 0.12 },
    regions: [
      { match: 'ctx-lh-medialorbitofrontal', color: '#F59E0B', opacity: 0.95 },
      { match: 'ctx-rh-medialorbitofrontal', color: '#F59E0B', opacity: 0.95 },
      { match: 'ctx-lh-posteriorcingulate', color: '#F59E0B', opacity: 0.96 },
      { match: 'ctx-rh-posteriorcingulate', color: '#F59E0B', opacity: 0.96 },
      { match: 'ctx-lh-precuneus', color: '#F59E0B', opacity: 0.94 },
      { match: 'ctx-rh-precuneus', color: '#F59E0B', opacity: 0.94 },
      { match: 'ctx-lh-insula', color: '#10B981', opacity: 0.95 },
      { match: 'ctx-rh-insula', color: '#10B981', opacity: 0.95 },
      { match: 'ctx-lh-caudalanteriorcingulate', color: '#10B981', opacity: 0.96 },
      { match: 'ctx-rh-caudalanteriorcingulate', color: '#10B981', opacity: 0.96 },
      { match: 'ctx-lh-rostralmiddlefrontal', color: '#38BDF8', opacity: 0.88 },
      { match: 'ctx-rh-rostralmiddlefrontal', color: '#38BDF8', opacity: 0.88 },
      { match: 'ctx-lh-superiorparietal', color: '#38BDF8', opacity: 0.85 },
      { match: 'ctx-rh-superiorparietal', color: '#38BDF8', opacity: 0.85 },
    ],
  },
  visual_pathway: {
    name: '视觉发生与中继通路（眼球 → 视网膜 → 视路 → LGN → V1）',
    colorMode: 'region',
    slices: { ras: [0, 22, -20] },
    regions: [
      { match: 9910, color: '#7DD3FC' },
      { match: 9911, color: '#F59E0B' },
      { match: 9912, color: '#FDE047' },
      { match: 9903, color: '#FACC15' },
      { match: 9952, color: '#34D399' },
      { match: 'Left-Thalamus', color: '#10B981' },
      { match: 'Right-Thalamus', color: '#10B981' },
      { match: 'ctx-lh-pericalcarine', color: '#EC4899' },
      { match: 'ctx-rh-pericalcarine', color: '#EC4899' },
      { match: 'ctx-lh-cuneus', color: '#F472B6' },
      { match: 'ctx-rh-cuneus', color: '#F472B6' },
      { match: 'ctx-lh-lingual', color: '#FB7185' },
      { match: 'ctx-rh-lingual', color: '#FB7185' },
    ],
  },
};

export function matchRecipeRule(items, key) {
  if (typeof key === 'number') return items.filter(it => it.id === key);
  const raw = String(key || '').trim();
  if (!raw) return [];
  if (/^\d+$/.test(raw)) {
    const num = parseInt(raw, 10);
    const hit = items.filter(it => it.id === num);
    if (hit.length) return hit;
  }
  const low = raw.toLowerCase();
  const exact = items.filter(it => (it.en || '').toLowerCase() === low || (it.cn || '').toLowerCase() === low);
  if (exact.length) return exact;
  const toks = low.split(/[\s,，、/+]+/).filter(Boolean);
  return items.filter(it => {
    const hay = ((it.cn || '') + ' ' + (it.en || '') + ' ' + (it.aliases || '')).toLowerCase();
    return toks.every(t => hay.includes(t));
  });
}

export function parseRecipeText(raw) {
  let s = String(raw || '').trim();
  const fence = s.match(/```(?:json|txt|recipe)?\s*([\s\S]*?)```/i);
  if (fence) s = fence[1].trim();
  return JSON.parse(s);
}

export function saveBrainSyncState(state) {
  try {
    localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify({ ...state, updatedAt: Date.now() }));
  } catch (_) {}
}

export function loadBrainSyncState() {
  try {
    const raw = localStorage.getItem(SYNC_STORAGE_KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    return obj && typeof obj === 'object' ? obj : null;
  } catch (_) {
    return null;
  }
}
