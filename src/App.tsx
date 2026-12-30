import { useEffect, useRef, useState } from 'react';
import type { BookPhase } from './engine/types';
import { SceneEngine3D } from './engine3d/sceneEngine';

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<SceneEngine3D | null>(null);

  const [sceneId, setSceneId] = useState<number>(3);
  const [sceneTitle, setSceneTitle] = useState<string>('Scene 3 — Castle Siege');
  const [bookPhase, setBookPhase] = useState<BookPhase>('opening');
  const [timeSec, setTimeSec] = useState(0);
  const [durationSec, setDurationSec] = useState(3.0);
  const [stageLabel, setStageLabel] = useState('book() · Open Living Pages');
  const [paused, setPaused] = useState(false);
  const [glyphScale, setGlyphScale] = useState(1.05);
  const [fps, setFps] = useState(60);
  const [muted, setMuted] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [hudVisible, setHudVisible] = useState(true);

  useEffect(() => {
    if (!mountRef.current) return;
    let engine: SceneEngine3D | null = null;
    try {
      engine = new SceneEngine3D(
        mountRef.current,
        {
          onFps: (next) => setFps(next),
          onTime: (t, dur, label) => {
            setTimeSec(t);
            setDurationSec(dur);
            setStageLabel(label);
          },
          onPhaseChange: (phase, id, title) => {
            setBookPhase(phase);
            setSceneId(id);
            setSceneTitle(title);
          },
          onContextLost: (lost) => setContextLost(lost),
        },
        3
      );
      engineRef.current = engine;
    } catch (err) {
      setEngineError(err instanceof Error ? err.message : 'Unable to start 3D ASCII renderer');
    }
    return () => {
      engine?.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleTogglePause = () => {
    const next = !paused;
    setPaused(next);
    engineRef.current?.setPaused(next);
  };

  const handleScrub = (val: number) => {
    setPaused(true);
    setTimeSec(val);
    engineRef.current?.setPaused(true);
    engineRef.current?.seekTo(val);
  };

  const handleGlyphScale = (val: number) => {
    setGlyphScale(val);
    engineRef.current?.setGlyphScale(val);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    engineRef.current?.setMuted(next);
  };

  const isClosed = bookPhase === 'closed';
  const isTransitioning = bookPhase === 'closing' || bookPhase === 'opening';

  return (
    <main className="relative h-[100dvh] w-full bg-[#05040f] text-[#e8d8a0] overflow-hidden select-none">
      {/* Full-bleed 3D ASCII Max Glyph Canvas */}
      <div ref={mountRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

      {(contextLost || engineError) && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#05040f]/95 text-center px-6">
          <p className="text-xs font-mono text-[#e8d8a0]">
            {engineError ?? 'Restoring GPU 3D ASCII context…'}
          </p>
        </div>
      )}

      {/* Minimal Floating Typographic Title & Stage Readout */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-2.5 text-[11px] sm:text-xs font-mono">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[#ffd97a] font-semibold truncate">
            {isClosed ? 'Closed Book · 波 Crest' : sceneTitle}
          </span>
          {sceneId <= 2 && !isClosed && (
            <span className="text-[#84ccb8] shrink-0">[LOCKED]</span>
          )}
          <span className="hidden sm:inline text-[#9fb5dc] truncate">
            · {bookPhase === 'closing' ? 'closing cover…' : bookPhase === 'opening' ? 'opening pages…' : stageLabel}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0 pointer-events-auto">
          <span className="tabular-nums text-[#9fb5dc]">
            {timeSec.toFixed(1)}s / {durationSec.toFixed(1)}s
          </span>
          <span
            className={`tabular-nums font-semibold ${
              fps >= 50 ? 'text-[#84ccb8]' : fps >= 35 ? 'text-[#ffd97a]' : 'text-[#d98468]'
            }`}
          >
            {fps} FPS
          </span>
          <button
            type="button"
            onClick={() => setHudVisible((v) => !v)}
            className="text-[#9fb5dc] hover:text-[#ffd97a] cursor-pointer"
          >
            [{hudVisible ? 'Hide' : 'Controls'}]
          </button>
        </div>
      </header>

      {/* Restored Interactive Controls + Close Book & Next Scene Transition */}
      {hudVisible && (
        <footer className="fixed bottom-2 left-1/2 -translate-x-1/2 z-20 w-[min(820px,95vw)] flex flex-col gap-1.5 px-3 py-2 bg-[#070616]/75 rounded-lg font-mono text-[11px]">
          <div className="flex items-center gap-3">
            <label htmlFor="scene-timeline" className="text-[#9fb5dc] shrink-0">
              turn()
            </label>
            <input
              id="scene-timeline"
              type="range"
              min={0}
              max={durationSec}
              step={0.05}
              value={Math.min(durationSec, timeSec)}
              onChange={(e) => handleScrub(Number(e.target.value))}
              className="flex-1 accent-[#ffd97a] cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 text-[#d9c484]">
            <button
              type="button"
              disabled={isTransitioning}
              onClick={() => {
                setPaused(false);
                engineRef.current?.goToPrevScene();
              }}
              className="text-[#9fb5dc] hover:text-[#ffd97a] disabled:opacity-45 cursor-pointer"
            >
              [← PREV]
            </button>
            <button
              type="button"
              disabled={isTransitioning}
              onClick={() => (isClosed ? engineRef.current?.openBook() : engineRef.current?.closeBook())}
              className="text-[#ffb86b] hover:text-[#ffd97a] disabled:opacity-45 cursor-pointer"
            >
              [{isClosed ? 'OPEN BOOK' : 'CLOSE BOOK'}]
            </button>
            <button
              type="button"
              disabled={isTransitioning}
              onClick={() => {
                setPaused(false);
                engineRef.current?.goToNextScene();
              }}
              className="text-[#00f2ff] hover:text-[#ffd97a] disabled:opacity-45 cursor-pointer"
            >
              [NEXT SCENE →]
            </button>
            <button
              type="button"
              onClick={() => {
                setPaused(false);
                engineRef.current?.replay();
              }}
              className="hover:text-[#ffd97a] cursor-pointer"
            >
              [Replay 0s]
            </button>
            <button
              type="button"
              onClick={handleTogglePause}
              className="hover:text-[#ffd97a] cursor-pointer"
            >
              [{paused ? 'Play' : 'Pause'}]
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.triggerWavePulse()}
              className="text-[#84ccb8] hover:text-[#ffd97a] cursor-pointer"
            >
              [Wave Pulse]
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.resetView()}
              className="hover:text-[#ffd97a] cursor-pointer"
            >
              [Reset View]
            </button>
            <button
              type="button"
              onClick={handleToggleMute}
              className="hover:text-[#ffd97a] cursor-pointer"
            >
              [Sound: {muted ? 'Off' : 'On'}]
            </button>
            <label className="flex items-center gap-1.5 text-[#9fb5dc]">
              <span>Glyph</span>
              <input
                type="range"
                min={0.65}
                max={1.6}
                step={0.05}
                value={glyphScale}
                onChange={(e) => handleGlyphScale(Number(e.target.value))}
                className="w-16 accent-[#ffd97a] cursor-pointer"
              />
            </label>
          </div>
        </footer>
      )}
    </main>
  );
}
