import { useEffect, useRef, useCallback } from 'react';
import { useFontStore } from '@/store/useFontStore';

export function useSimulation() {
  const {
    simulationStatus,
    playbackSpeed,
    currentMs,
    totalDurationMs,
    networkDelayMs,
    setCurrentMs,
    finishSimulation,
    fontLoaded,
    setFontLoaded,
    fontLoadError,
    setFontLoadError,
  } = useFontStore();

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const tick = useCallback(
    (timestamp: number) => {
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = timestamp;
      }

      const deltaMs = (timestamp - lastTimeRef.current) * playbackSpeed;
      lastTimeRef.current = timestamp;

      const newMs = currentMs + deltaMs;

      if (newMs >= totalDurationMs) {
        setCurrentMs(totalDurationMs);
        finishSimulation();
        return;
      }

      setCurrentMs(Math.round(newMs));
    },
    [currentMs, playbackSpeed, totalDurationMs, setCurrentMs, finishSimulation]
  );

  useEffect(() => {
    if (simulationStatus === 'playing') {
      lastTimeRef.current = 0;
      const loop = (timestamp: number) => {
        tick(timestamp);
        if (useFontStore.getState().simulationStatus === 'playing') {
          rafRef.current = requestAnimationFrame(loop);
        }
      };
      rafRef.current = requestAnimationFrame(loop);
    }

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [simulationStatus, tick]);

  const fontUrl = useFontStore((s) => s.fontUrl);

  useEffect(() => {
    if (simulationStatus !== 'playing') return;

    setFontLoaded(false);
    setFontLoadError(false);

    const timeout = setTimeout(() => {
      const fontName = 'custom-preview-font';
      const fontFace = new FontFace(fontName, `url(${fontUrl})`, {
        display: 'swap',
      });

      fontFace
        .load()
        .then((loaded) => {
          document.fonts.add(loaded);
          setFontLoaded(true);
        })
        .catch(() => {
          setFontLoadError(true);
        });
    }, 200);

    return () => clearTimeout(timeout);
  }, [simulationStatus, fontUrl, setFontLoaded, setFontLoadError]);
}

export function useFontPreviewLoader() {
  const { fontUrl, selectedStrategies } = useFontStore();

  useEffect(() => {
    selectedStrategies.forEach((strategy) => {
      const fontName = `custom-preview-${strategy}`;
      const existing = document.fonts.check(`16px "${fontName}"`);
      if (!existing) {
        const fontFace = new FontFace(fontName, `url(${fontUrl})`, {
          display: 'swap',
        });
        fontFace.load().then((loaded) => {
          document.fonts.add(loaded);
        }).catch(() => {});
      }
    });
  }, [fontUrl, selectedStrategies]);
}
