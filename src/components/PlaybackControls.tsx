import { useFontStore, type PlaybackSpeed } from '@/store/useFontStore';
import { Play, Pause, RotateCcw, Gauge } from 'lucide-react';

const SPEED_OPTIONS: { value: PlaybackSpeed; label: string }[] = [
  { value: 0.5, label: '0.5x' },
  { value: 1, label: '1x' },
  { value: 2, label: '2x' },
  { value: 4, label: '4x' },
];

export default function PlaybackControls() {
  const {
    simulationStatus,
    playbackSpeed,
    setPlaybackSpeed,
    currentMs,
    totalDurationMs,
    startSimulation,
    pauseSimulation,
    resetSimulation,
    setCurrentMs,
  } = useFontStore();

  const isPlaying = simulationStatus === 'playing';
  const isIdle = simulationStatus === 'idle';
  const isFinished = simulationStatus === 'finished';
  const progress = totalDurationMs > 0 ? (currentMs / totalDurationMs) * 100 : 0;

  const handlePlayPause = () => {
    if (isIdle || isFinished) {
      startSimulation();
    } else if (isPlaying) {
      pauseSimulation();
    } else {
      startSimulation();
    }
  };

  return (
    <div className="flex items-center gap-4 px-5 py-3 rounded-xl border border-slate-700/30 bg-slate-900/70 backdrop-blur-sm">
      <button
        onClick={handlePlayPause}
        className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95"
        style={{
          background: isPlaying
            ? 'linear-gradient(135deg, #F59E0B, #D97706)'
            : 'linear-gradient(135deg, #06B6D4, #0891B2)',
          boxShadow: isPlaying
            ? '0 0 20px rgba(245,158,11,0.3)'
            : '0 0 20px rgba(6,182,212,0.3)',
        }}
      >
        {isPlaying ? (
          <Pause size={18} className="text-white" />
        ) : (
          <Play size={18} className="text-white ml-0.5" />
        )}
      </button>

      <button
        onClick={resetSimulation}
        className="w-8 h-8 rounded-lg bg-slate-800/60 border border-slate-700/30 flex items-center justify-center hover:bg-slate-700/50 transition-all"
      >
        <RotateCcw size={14} className="text-slate-400" />
      </button>

      <div className="flex-1 flex items-center gap-3">
        <div className="flex-1 relative h-2 rounded-full bg-slate-800/80 cursor-pointer group"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            setCurrentMs(Math.round(percent * totalDurationMs));
          }}
        >
          <div
            className="h-full rounded-full transition-all duration-75"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #06B6D4, #8B5CF6)',
              boxShadow: '0 0 8px rgba(6,182,212,0.4)',
            }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-cyan-400 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ left: `${progress}%`, transform: `translateX(-50%) translateY(-50%)` }}
          />
        </div>
        <span className="text-xs font-mono text-slate-400 min-w-[70px] text-right">
          {currentMs}ms / {totalDurationMs}ms
        </span>
      </div>

      <div className="flex items-center gap-1">
        <Gauge size={13} className="text-slate-500 mr-1" />
        {SPEED_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setPlaybackSpeed(opt.value)}
            className={`px-2 py-1 rounded-md text-[10px] font-mono transition-all ${
              playbackSpeed === opt.value
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
