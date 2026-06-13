import { type FontDisplayValue, type RenderState, getRenderStateAtTime, getStrategyDefinition } from '@/lib/fontStrategies';
import { useFontStore } from '@/store/useFontStore';
import { Eye, EyeOff, AlertTriangle, Check } from 'lucide-react';

const STRATEGY_ACCENT: Record<FontDisplayValue, string> = {
  auto: '#8B5CF6',
  block: '#EC4899',
  swap: '#F59E0B',
  fallback: '#06B6D4',
  optional: '#10B981',
};

const STATE_CONFIG: Record<RenderState, { icon: typeof Eye; label: string; color: string; bgColor: string }> = {
  invisible: { icon: EyeOff, label: '文本不可见', color: '#EC4899', bgColor: 'rgba(236,72,153,0.1)' },
  fallback: { icon: AlertTriangle, label: '回退字体', color: '#F59E0B', bgColor: 'rgba(245,158,11,0.1)' },
  custom: { icon: Check, label: '自定义字体', color: '#06B6D4', bgColor: 'rgba(6,182,212,0.1)' },
  abandoned: { icon: EyeOff, label: '放弃替换', color: '#EF4444', bgColor: 'rgba(239,68,68,0.1)' },
};

interface StrategyCardProps {
  strategy: FontDisplayValue;
}

export default function StrategyCard({ strategy }: StrategyCardProps) {
  const { currentMs, networkDelayMs, testText, fontUrl, fontLoaded, fontLoadError } = useFontStore();
  const def = getStrategyDefinition(strategy);
  const accent = STRATEGY_ACCENT[strategy];
  const renderState = getRenderStateAtTime(strategy, currentMs, networkDelayMs);
  const stateConfig = STATE_CONFIG[renderState];
  const StateIcon = stateConfig.icon;

  const fontIsReady = fontLoaded && !fontLoadError;

  const getDisplayStyle = (): React.CSSProperties => {
    switch (renderState) {
      case 'invisible':
        return { visibility: 'hidden' as const };
      case 'fallback':
        return { fontFamily: 'serif' };
      case 'custom':
        return fontIsReady
          ? { fontFamily: `"custom-preview-${strategy}", serif` }
          : { fontFamily: 'serif' };
      case 'abandoned':
        return { fontFamily: 'serif', opacity: 0.7 };
      default:
        return {};
    }
  };

  const phases = def.getPhases(networkDelayMs);
  const currentPhase = phases.find((p) => currentMs >= p.startMs && currentMs < p.endMs);
  const progressPercent = Math.min((currentMs / (networkDelayMs + 500)) * 100, 100);

  return (
    <div
      className="rounded-xl border overflow-hidden transition-all"
      style={{
        borderColor: accent + '30',
        background: 'linear-gradient(135deg, rgba(15,23,42,0.9) 0%, rgba(30,41,59,0.7) 100%)',
      }}
    >
      <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ borderColor: accent + '20' }}>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: accent, boxShadow: `0 0 8px ${accent}60` }} />
          <span className="text-sm font-mono font-bold" style={{ color: accent }}>
            font-display: {strategy}
          </span>
        </div>
        <div
          className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono"
          style={{ backgroundColor: stateConfig.bgColor, color: stateConfig.color }}
        >
          <StateIcon size={11} />
          {stateConfig.label}
        </div>
      </div>

      <div className="px-4 py-4">
        <div
          className="rounded-lg p-4 min-h-[80px] flex items-center justify-center border border-slate-700/30"
          style={{
            background: 'rgba(2,6,23,0.5)',
            ...getDisplayStyle(),
          }}
        >
          <p className="text-base leading-relaxed text-slate-200 text-center">
            {testText}
          </p>
        </div>
      </div>

      <div className="px-4 pb-3 space-y-2">
        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
          <span>渲染阶段</span>
          {currentPhase && (
            <span style={{ color: currentPhase.color }}>
              ● {currentPhase.label}
            </span>
          )}
        </div>
        <div className="h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
          <div className="flex h-full">
            {phases.map((phase, i) => {
              const totalMs = networkDelayMs + 500;
              const widthPercent = ((phase.endMs - phase.startMs) / totalMs) * 100;
              const leftPercent = (phase.startMs / totalMs) * 100;
              const isActive = currentMs >= phase.startMs && currentMs < phase.endMs;
              return (
                <div
                  key={i}
                  className="h-full transition-all duration-100"
                  style={{
                    width: `${widthPercent}%`,
                    backgroundColor: isActive ? phase.color : phase.color + '40',
                    marginLeft: i === 0 ? '0' : undefined,
                    opacity: currentMs >= phase.startMs ? 1 : 0.3,
                  }}
                />
              );
            })}
          </div>
        </div>
        <div className="flex justify-between text-[10px] font-mono text-slate-600">
          <span>0ms</span>
          <span>{networkDelayMs}ms</span>
          <span>{networkDelayMs + 500}ms</span>
        </div>
      </div>

      <div className="px-4 pb-3">
        <div
          className="h-0.5 rounded-full bg-slate-800/60"
        >
          <div
            className="h-full rounded-full transition-all duration-75"
            style={{
              width: `${progressPercent}%`,
              backgroundColor: accent,
              boxShadow: `0 0 6px ${accent}60`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
