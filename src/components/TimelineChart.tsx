import { useFontStore } from '@/store/useFontStore';
import { type FontDisplayValue, getStrategyDefinition } from '@/lib/fontStrategies';

const STRATEGY_ACCENT: Record<FontDisplayValue, string> = {
  auto: '#8B5CF6',
  block: '#EC4899',
  swap: '#F59E0B',
  fallback: '#06B6D4',
  optional: '#10B981',
};

const PHASE_LABELS: Record<string, { label: string; shortLabel: string }> = {
  request: { label: '字体请求', shortLabel: '请求' },
  foit: { label: 'FOIT（不可见）', shortLabel: 'FOIT' },
  fout: { label: 'FOUT（回退字体）', shortLabel: 'FOUT' },
  loaded: { label: '自定义字体', shortLabel: '加载' },
  failed: { label: '放弃替换', shortLabel: '放弃' },
};

export default function TimelineChart() {
  const { selectedStrategies, networkDelayMs, currentMs } = useFontStore();
  const totalMs = networkDelayMs + 500;

  const timeMarkers = [0, 100, 1000, 3000, networkDelayMs, totalMs].filter(
    (t) => t <= totalMs
  );
  const uniqueMarkers = [...new Set(timeMarkers)].sort((a, b) => a - b);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-1.5 h-6 rounded-full bg-amber-400" />
        <h2 className="text-sm font-mono font-bold text-amber-300 tracking-widest uppercase">
          时间线分析
        </h2>
      </div>

      <div className="rounded-xl border border-slate-700/30 bg-slate-900/50 p-4 overflow-x-auto">
        <div className="min-w-[500px]">
          <div className="relative h-8 mb-1">
            {uniqueMarkers.map((ms) => {
              const left = (ms / totalMs) * 100;
              return (
                <div
                  key={ms}
                  className="absolute top-0 flex flex-col items-center"
                  style={{ left: `${left}%`, transform: 'translateX(-50%)' }}
                >
                  <div className="h-3 w-px bg-slate-600" />
                  <span className="text-[9px] font-mono text-slate-500 mt-0.5 whitespace-nowrap">
                    {ms}ms
                  </span>
                </div>
              );
            })}
          </div>

          <div className="space-y-3">
            {selectedStrategies.map((strategy) => {
              const def = getStrategyDefinition(strategy);
              const phases = def.getPhases(networkDelayMs);
              const accent = STRATEGY_ACCENT[strategy];

              return (
                <div key={strategy} className="flex items-center gap-3">
                  <span
                    className="text-[11px] font-mono font-bold min-w-[70px] text-right"
                    style={{ color: accent }}
                  >
                    {strategy}
                  </span>
                  <div className="flex-1 h-7 rounded-md bg-slate-800/60 overflow-hidden relative flex">
                    {phases.map((phase, i) => {
                      const widthPercent = Math.max(((phase.endMs - phase.startMs) / totalMs) * 100, 0.5);
                      const isActive = currentMs >= phase.startMs && currentMs < phase.endMs;
                      const isPast = currentMs >= phase.endMs;
                      const label = PHASE_LABELS[phase.name];
                      const showLabel = widthPercent > 8;

                      return (
                        <div
                          key={i}
                          className="h-full flex items-center justify-center relative group transition-all duration-75"
                          style={{
                            width: `${widthPercent}%`,
                            backgroundColor: isActive
                              ? phase.color
                              : isPast
                              ? phase.color + '60'
                              : phase.color + '25',
                          }}
                        >
                          {showLabel && (
                            <span className="text-[9px] font-mono text-white/80 truncate px-1">
                              {label?.shortLabel || phase.label}
                            </span>
                          )}
                          <div className="absolute bottom-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{ backgroundColor: phase.color }} />
                        </div>
                      );
                    })}

                    {currentMs > 0 && (
                      <div
                        className="absolute top-0 bottom-0 w-0.5 z-10"
                        style={{
                          left: `${(currentMs / totalMs) * 100}%`,
                          backgroundColor: '#fff',
                          boxShadow: '0 0 4px rgba(255,255,255,0.5)',
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-700/30">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-2 rounded-sm" style={{ backgroundColor: '#EC4899' }} />
              <span className="text-[10px] font-mono text-slate-500">FOIT</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-2 rounded-sm" style={{ backgroundColor: '#F59E0B' }} />
              <span className="text-[10px] font-mono text-slate-500">FOUT</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-2 rounded-sm" style={{ backgroundColor: '#06B6D4' }} />
              <span className="text-[10px] font-mono text-slate-500">自定义字体</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-2 rounded-sm" style={{ backgroundColor: '#EF4444' }} />
              <span className="text-[10px] font-mono text-slate-500">放弃替换</span>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-700/30 bg-slate-900/50 p-4">
        <h3 className="text-xs font-mono font-bold text-slate-400 mb-3">关键指标对比</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-[11px] font-mono">
            <thead>
              <tr className="text-slate-500 border-b border-slate-700/30">
                <th className="text-left py-2 pr-4">策略</th>
                <th className="text-right py-2 px-3">FOIT 时长</th>
                <th className="text-right py-2 px-3">FOUT 时长</th>
                <th className="text-right py-2 pl-3">字体生效时间</th>
              </tr>
            </thead>
            <tbody>
              {selectedStrategies.map((strategy) => {
                const def = getStrategyDefinition(strategy);
                const phases = def.getPhases(networkDelayMs);
                const foitPhase = phases.find((p) => p.name === 'foit');
                const foutPhase = phases.find((p) => p.name === 'fout');
                const loadedPhase = phases.find((p) => p.name === 'loaded');
                const failedPhase = phases.find((p) => p.name === 'failed');

                const foitDuration = foitPhase ? foitPhase.endMs - foitPhase.startMs : 0;
                const foutDuration = foutPhase ? foutPhase.endMs - foutPhase.startMs : 0;
                const fontReadyMs = loadedPhase
                  ? loadedPhase.startMs
                  : failedPhase
                  ? '∞'
                  : '∞';

                return (
                  <tr key={strategy} className="border-b border-slate-800/30">
                    <td className="py-2 pr-4" style={{ color: STRATEGY_ACCENT[strategy] }}>
                      {strategy}
                    </td>
                    <td className="text-right py-2 px-3">
                      <span className={foitDuration > 100 ? 'text-pink-400' : 'text-slate-400'}>
                        {foitDuration > 0 ? `${foitDuration}ms` : '0ms'}
                      </span>
                    </td>
                    <td className="text-right py-2 px-3">
                      <span className={foutDuration > 0 ? 'text-amber-400' : 'text-slate-400'}>
                        {foutDuration > 0 ? `${foutDuration}ms` : '0ms'}
                      </span>
                    </td>
                    <td className="text-right py-2 pl-3">
                      <span className={typeof fontReadyMs === 'number' ? 'text-cyan-400' : 'text-red-400'}>
                        {typeof fontReadyMs === 'number' ? `${fontReadyMs}ms` : fontReadyMs}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
