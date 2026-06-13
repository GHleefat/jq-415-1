export type FontDisplayValue = 'auto' | 'block' | 'swap' | 'fallback' | 'optional';

export interface StrategyPhase {
  name: 'request' | 'foit' | 'fout' | 'loaded' | 'failed';
  startMs: number;
  endMs: number;
  label: string;
  color: string;
}

export interface StrategyDefinition {
  id: FontDisplayValue;
  name: string;
  description: string;
  useCase: string;
  pros: string[];
  cons: string[];
  foitDurationMs: number;
  swapTimeoutMs: number;
  getPhases: (fontLoadMs: number) => StrategyPhase[];
}

const STRATEGY_DEFINITIONS: Record<FontDisplayValue, StrategyDefinition> = {
  auto: {
    id: 'auto',
    name: 'auto',
    description: '浏览器自行决定字体显示策略，通常表现为与 block 类似的行为',
    useCase: '不确定时的默认选择，不推荐主动使用',
    pros: ['无需额外配置', '浏览器可能做出合理选择'],
    cons: ['行为不可预测', '不同浏览器表现不一致', '可能出现长时间 FOIT'],
    foitDurationMs: 3000,
    swapTimeoutMs: Infinity,
    getPhases: (fontLoadMs) => {
      const phases: StrategyPhase[] = [
        { name: 'request', startMs: 0, endMs: 0, label: '请求', color: '#475569' },
        { name: 'foit', startMs: 0, endMs: Math.min(fontLoadMs, 3000), label: 'FOIT', color: '#EC4899' },
      ];
      if (fontLoadMs <= 3000) {
        phases.push({ name: 'loaded', startMs: fontLoadMs, endMs: fontLoadMs + 100, label: '加载完成', color: '#06B6D4' });
      } else {
        phases.push({ name: 'foit', startMs: 3000, endMs: 3000, label: 'FOIT 超时', color: '#EC4899' });
        phases.push({ name: 'fout', startMs: 3000, endMs: fontLoadMs, label: 'FOUT', color: '#F59E0B' });
        phases.push({ name: 'loaded', startMs: fontLoadMs, endMs: fontLoadMs + 100, label: '加载完成', color: '#06B6D4' });
      }
      return phases;
    },
  },
  block: {
    id: 'block',
    name: 'block',
    description: '字体加载完成前文本完全不可见，FOIT 最长 3 秒，超时后显示回退字体',
    useCase: '品牌字体必须展示、文本可见性不关键的场景',
    pros: ['无 FOUT，字体一致性好', '视觉跳跃最小'],
    cons: ['长时间空白文本', '用户体验差', '可能阻塞阅读'],
    foitDurationMs: 3000,
    swapTimeoutMs: Infinity,
    getPhases: (fontLoadMs) => {
      const phases: StrategyPhase[] = [
        { name: 'request', startMs: 0, endMs: 0, label: '请求', color: '#475569' },
        { name: 'foit', startMs: 0, endMs: Math.min(fontLoadMs, 3000), label: 'FOIT', color: '#EC4899' },
      ];
      if (fontLoadMs <= 3000) {
        phases.push({ name: 'loaded', startMs: fontLoadMs, endMs: fontLoadMs + 100, label: '加载完成', color: '#06B6D4' });
      } else {
        phases.push({ name: 'fout', startMs: 3000, endMs: fontLoadMs, label: 'FOUT', color: '#F59E0B' });
        phases.push({ name: 'loaded', startMs: fontLoadMs, endMs: fontLoadMs + 100, label: '加载完成', color: '#06B6D4' });
      }
      return phases;
    },
  },
  swap: {
    id: 'swap',
    name: 'swap',
    description: '立即显示回退字体，自定义字体加载完成后替换，始终会发生 FOUT',
    useCase: '内容优先、快速展示比字体一致性更重要的场景',
    pros: ['零 FOIT', '内容立即可见', '用户体验好'],
    cons: ['必定 FOUT', '字体切换造成布局偏移 (CLS)', '视觉跳跃明显'],
    foitDurationMs: 0,
    swapTimeoutMs: Infinity,
    getPhases: (fontLoadMs) => [
      { name: 'request', startMs: 0, endMs: 0, label: '请求', color: '#475569' },
      { name: 'fout', startMs: 0, endMs: fontLoadMs, label: 'FOUT', color: '#F59E0B' },
      { name: 'loaded', startMs: fontLoadMs, endMs: fontLoadMs + 100, label: '加载完成', color: '#06B6D4' },
    ],
  },
  fallback: {
    id: 'fallback',
    name: 'fallback',
    description: '极短 FOIT（~100ms），超时后显示回退字体，但只在有限时间窗口内等待替换',
    useCase: '平衡内容可见性和字体一致性的折中方案',
    pros: ['极短 FOIT', '有限 FOUT 窗口', '较好的折中策略'],
    cons: ['仍有短暂空白', '字体加载过慢则永远不会显示', '布局仍可能偏移'],
    foitDurationMs: 100,
    swapTimeoutMs: 3000,
    getPhases: (fontLoadMs) => {
      const phases: StrategyPhase[] = [
        { name: 'request', startMs: 0, endMs: 0, label: '请求', color: '#475569' },
        { name: 'foit', startMs: 0, endMs: 100, label: 'FOIT', color: '#EC4899' },
      ];
      if (fontLoadMs <= 100) {
        phases.push({ name: 'loaded', startMs: 100, endMs: 200, label: '加载完成', color: '#06B6D4' });
      } else if (fontLoadMs <= 3100) {
        phases.push({ name: 'fout', startMs: 100, endMs: fontLoadMs, label: 'FOUT', color: '#F59E0B' });
        phases.push({ name: 'loaded', startMs: fontLoadMs, endMs: fontLoadMs + 100, label: '加载完成', color: '#06B6D4' });
      } else {
        phases.push({ name: 'fout', startMs: 100, endMs: 3100, label: 'FOUT', color: '#F59E0B' });
        phases.push({ name: 'failed', startMs: 3100, endMs: fontLoadMs, label: '放弃替换', color: '#EF4444' });
      }
      return phases;
    },
  },
  optional: {
    id: 'optional',
    name: 'optional',
    description: '极短 FOIT（~100ms），若字体未快速加载则永不再替换，适合非关键装饰字体',
    useCase: '字体仅为装饰、网络不可靠、用户可能离线的场景',
    pros: ['几乎无布局偏移', '零 FOUT（大多数情况）', '最稳定的视觉体验'],
    cons: ['自定义字体可能永远不会显示', '首屏字体效果不可控', '不适合品牌字体'],
    foitDurationMs: 100,
    swapTimeoutMs: 100,
    getPhases: (fontLoadMs) => {
      const phases: StrategyPhase[] = [
        { name: 'request', startMs: 0, endMs: 0, label: '请求', color: '#475569' },
        { name: 'foit', startMs: 0, endMs: 100, label: 'FOIT', color: '#EC4899' },
      ];
      if (fontLoadMs <= 100) {
        phases.push({ name: 'loaded', startMs: 100, endMs: 200, label: '加载完成', color: '#06B6D4' });
      } else {
        phases.push({ name: 'failed', startMs: 100, endMs: fontLoadMs, label: '放弃替换', color: '#EF4444' });
      }
      return phases;
    },
  },
};

export function getStrategyDefinition(id: FontDisplayValue): StrategyDefinition {
  return STRATEGY_DEFINITIONS[id];
}

export function getAllStrategies(): StrategyDefinition[] {
  return Object.values(STRATEGY_DEFINITIONS);
}

export type RenderState = 'invisible' | 'fallback' | 'custom' | 'abandoned';

export function getRenderStateAtTime(
  strategy: FontDisplayValue,
  currentMs: number,
  fontLoadMs: number
): RenderState {
  const def = STRATEGY_DEFINITIONS[strategy];
  const phases = def.getPhases(fontLoadMs);

  for (const phase of phases) {
    if (currentMs >= phase.startMs && currentMs < phase.endMs) {
      switch (phase.name) {
        case 'request':
          return 'invisible';
        case 'foit':
          return 'invisible';
        case 'fout':
          return 'fallback';
        case 'loaded':
          return 'custom';
        case 'failed':
          return 'abandoned';
      }
    }
  }

  const lastPhase = phases[phases.length - 1];
  if (lastPhase && currentMs >= lastPhase.endMs) {
    if (lastPhase.name === 'loaded') return 'custom';
    if (lastPhase.name === 'failed') return 'abandoned';
  }

  return 'invisible';
}

export const DEFAULT_FONT_URL = 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxK.woff2';
export const DEFAULT_TEST_TEXT = 'The quick brown fox jumps over the lazy dog. 天地玄黄，宇宙洪荒。';
export const DEFAULT_NETWORK_DELAY_MS = 3000;

export const NETWORK_PRESETS = [
  { label: '快速 WiFi', delayMs: 500 },
  { label: '普通 4G', delayMs: 1500 },
  { label: '慢速 3G', delayMs: 3000 },
  { label: '极慢 2G', delayMs: 6000 },
  { label: '自定义', delayMs: 0 },
];
