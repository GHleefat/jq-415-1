import { useFontStore } from '@/store/useFontStore';
import { type FontDisplayValue, getAllStrategies, NETWORK_PRESETS } from '@/lib/fontStrategies';
import { Link2, Type, Wifi, Layers } from 'lucide-react';

const ALL_STRATEGIES = getAllStrategies();

const STRATEGY_COLORS: Record<FontDisplayValue, string> = {
  auto: '#8B5CF6',
  block: '#EC4899',
  swap: '#F59E0B',
  fallback: '#06B6D4',
  optional: '#10B981',
};

export default function ConfigPanel() {
  const {
    fontUrl, setFontUrl,
    testText, setTestText,
    networkDelayMs, setNetworkDelayMs,
    selectedStrategies, toggleStrategy,
    simulationStatus,
  } = useFontStore();

  const isRunning = simulationStatus === 'playing' || simulationStatus === 'paused';

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-1.5 h-6 rounded-full bg-cyan-400" />
        <h2 className="text-sm font-mono font-bold text-cyan-300 tracking-widest uppercase">
          配置面板
        </h2>
      </div>

      <div className="space-y-1.5">
        <label className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <Link2 size={13} className="text-cyan-500" />
          字体文件 URL
        </label>
        <input
          type="text"
          value={fontUrl}
          onChange={(e) => setFontUrl(e.target.value)}
          disabled={isRunning}
          placeholder="输入 .woff2 / .woff / .ttf 文件地址"
          className="w-full bg-slate-800/60 border border-slate-700/50 rounded-lg px-3 py-2.5 text-xs font-mono text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all disabled:opacity-50"
        />
        <p className="text-[10px] font-mono text-slate-600">
          支持 WOFF2 / WOFF / TTF / OTF 格式
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <Type size={13} className="text-cyan-500" />
          测试文本
        </label>
        <textarea
          value={testText}
          onChange={(e) => setTestText(e.target.value)}
          disabled={isRunning}
          rows={3}
          className="w-full bg-slate-800/60 border border-slate-700/50 rounded-lg px-3 py-2.5 text-xs font-mono text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all resize-none disabled:opacity-50"
        />
      </div>

      <div className="space-y-1.5">
        <label className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <Wifi size={13} className="text-cyan-500" />
          网络延迟模拟
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {NETWORK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                if (preset.delayMs > 0) setNetworkDelayMs(preset.delayMs);
              }}
              disabled={isRunning}
              className={`px-2 py-1.5 rounded-md text-[10px] font-mono transition-all ${
                preset.delayMs > 0 && networkDelayMs === preset.delayMs
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'bg-slate-800/40 text-slate-500 border border-slate-700/30 hover:border-slate-600/50'
              } disabled:opacity-50`}
            >
              {preset.label}
              {preset.delayMs > 0 && (
                <span className="block text-[9px] text-slate-600 mt-0.5">{preset.delayMs}ms</span>
              )}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-2">
          <input
            type="range"
            min={100}
            max={10000}
            step={100}
            value={networkDelayMs}
            onChange={(e) => setNetworkDelayMs(Number(e.target.value))}
            disabled={isRunning}
            className="flex-1 h-1.5 bg-slate-700 rounded-full appearance-none cursor-pointer accent-cyan-500 disabled:opacity-50"
          />
          <span className="text-xs font-mono text-cyan-400 min-w-[60px] text-right">
            {networkDelayMs}ms
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <Layers size={13} className="text-cyan-500" />
          对比策略选择
        </label>
        <div className="space-y-1.5">
          {ALL_STRATEGIES.map((strategy) => {
            const isSelected = selectedStrategies.includes(strategy.id);
            return (
              <button
                key={strategy.id}
                onClick={() => toggleStrategy(strategy.id)}
                disabled={isRunning}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-all ${
                  isSelected
                    ? 'bg-slate-800/80 border border-slate-600/50'
                    : 'bg-slate-900/40 border border-slate-800/30 opacity-50'
                } disabled:cursor-not-allowed`}
              >
                <div
                  className="w-3 h-3 rounded-sm flex items-center justify-center border transition-all"
                  style={{
                    borderColor: isSelected ? STRATEGY_COLORS[strategy.id] : '#475569',
                    backgroundColor: isSelected ? STRATEGY_COLORS[strategy.id] + '30' : 'transparent',
                  }}
                >
                  {isSelected && (
                    <div
                      className="w-1.5 h-1.5 rounded-sm"
                      style={{ backgroundColor: STRATEGY_COLORS[strategy.id] }}
                    />
                  )}
                </div>
                <div className="flex-1">
                  <span
                    className="text-xs font-mono font-bold"
                    style={{ color: isSelected ? STRATEGY_COLORS[strategy.id] : '#64748B' }}
                  >
                    {strategy.name}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
