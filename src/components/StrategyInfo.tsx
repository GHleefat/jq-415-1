import { type FontDisplayValue, getStrategyDefinition } from '@/lib/fontStrategies';
import { ChevronDown, ChevronUp, ThumbsUp, ThumbsDown, Lightbulb } from 'lucide-react';
import { useState } from 'react';

const STRATEGY_ACCENT: Record<FontDisplayValue, string> = {
  auto: '#8B5CF6',
  block: '#EC4899',
  swap: '#F59E0B',
  fallback: '#06B6D4',
  optional: '#10B981',
};

interface StrategyInfoProps {
  strategies: FontDisplayValue[];
}

export default function StrategyInfo({ strategies }: StrategyInfoProps) {
  const [expanded, setExpanded] = useState<Set<FontDisplayValue>>(new Set());

  const toggleExpand = (id: FontDisplayValue) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-1.5 h-6 rounded-full bg-emerald-400" />
        <h2 className="text-sm font-mono font-bold text-emerald-300 tracking-widest uppercase">
          策略详解
        </h2>
      </div>

      {strategies.map((strategyId) => {
        const def = getStrategyDefinition(strategyId);
        const accent = STRATEGY_ACCENT[strategyId];
        const isExpanded = expanded.has(strategyId);

        return (
          <div
            key={strategyId}
            className="rounded-lg border overflow-hidden transition-all"
            style={{ borderColor: accent + '20' }}
          >
            <button
              onClick={() => toggleExpand(strategyId)}
              className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-900/50 hover:bg-slate-800/50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
                <span className="text-xs font-mono font-bold" style={{ color: accent }}>
                  {def.name}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  {def.description.slice(0, 30)}...
                </span>
              </div>
              {isExpanded ? (
                <ChevronUp size={14} className="text-slate-500" />
              ) : (
                <ChevronDown size={14} className="text-slate-500" />
              )}
            </button>

            {isExpanded && (
              <div className="px-4 py-3 space-y-3 bg-slate-900/30">
                <p className="text-xs text-slate-400 leading-relaxed">
                  {def.description}
                </p>

                <div className="flex items-start gap-2">
                  <Lightbulb size={12} className="text-amber-500 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[10px] font-mono text-amber-400">适用场景</span>
                    <p className="text-[11px] text-slate-400 mt-0.5">{def.useCase}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <ThumbsUp size={12} className="text-emerald-500 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[10px] font-mono text-emerald-400">优点</span>
                    <ul className="mt-0.5 space-y-0.5">
                      {def.pros.map((pro, i) => (
                        <li key={i} className="text-[11px] text-slate-400 flex items-center gap-1">
                          <span className="text-emerald-600">+</span> {pro}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <ThumbsDown size={12} className="text-red-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[10px] font-mono text-red-400">缺点</span>
                    <ul className="mt-0.5 space-y-0.5">
                      {def.cons.map((con, i) => (
                        <li key={i} className="text-[11px] text-slate-400 flex items-center gap-1">
                          <span className="text-red-600">−</span> {con}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
