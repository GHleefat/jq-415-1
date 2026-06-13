import { useFontStore } from '@/store/useFontStore';
import { useSimulation, useFontPreviewLoader } from '@/hooks/useSimulation';
import ConfigPanel from '@/components/ConfigPanel';
import ComparisonArea from '@/components/ComparisonArea';
import TimelineChart from '@/components/TimelineChart';
import PlaybackControls from '@/components/PlaybackControls';
import StrategyInfo from '@/components/StrategyInfo';
import { Type, Zap } from 'lucide-react';

export default function Home() {
  const { selectedStrategies, simulationStatus } = useFontStore();

  useSimulation();
  useFontPreviewLoader();

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-200">
      <div className="fixed inset-0 pointer-events-none opacity-[0.015]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
      }} />

      <header className="border-b border-slate-800/50 bg-slate-900/30 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #06B6D4, #8B5CF6)' }}>
              <Type size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-mono font-bold text-slate-100">
                Font Loading Strategy Lab
              </h1>
              <p className="text-[10px] font-mono text-slate-500">
                字体加载策略对比工具 · FOIT / FOUT 可视化分析
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono ${
              simulationStatus === 'playing'
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                : simulationStatus === 'paused'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                : simulationStatus === 'finished'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'bg-slate-800/50 text-slate-500 border border-slate-700/30'
            }`}>
              <Zap size={10} />
              {simulationStatus === 'idle' && '就绪'}
              {simulationStatus === 'playing' && '模拟中'}
              {simulationStatus === 'paused' && '已暂停'}
              {simulationStatus === 'finished' && '已完成'}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-6 py-6">
        <div className="grid grid-cols-1 xl:grid-cols-[280px_1fr] gap-6">
          <aside className="xl:sticky xl:top-[73px] xl:self-start">
            <div className="rounded-xl border border-slate-700/30 bg-slate-900/40 backdrop-blur-sm p-5">
              <ConfigPanel />
            </div>
          </aside>

          <div className="space-y-6 min-w-0">
            <PlaybackControls />

            <section>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1.5 h-6 rounded-full bg-pink-400" />
                <h2 className="text-sm font-mono font-bold text-pink-300 tracking-widest uppercase">
                  策略对比
                </h2>
                <span className="text-[10px] font-mono text-slate-600 ml-2">
                  并排观察不同 font-display 值的渲染过程
                </span>
              </div>
              <ComparisonArea />
            </section>

            <TimelineChart />

            <StrategyInfo strategies={selectedStrategies} />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800/30 mt-12">
        <div className="max-w-[1600px] mx-auto px-6 py-4 text-center">
          <p className="text-[10px] font-mono text-slate-700">
            Font Loading Strategy Lab · 帮助开发者选择最佳字体加载策略
          </p>
        </div>
      </footer>
    </div>
  );
}
