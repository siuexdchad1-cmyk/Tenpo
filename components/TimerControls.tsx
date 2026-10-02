'use client';

import React, { useRef } from 'react';
import { useTimerStore } from '../store/timerStore';
import { formatTime } from '../lib/timer';
import { Play, Pause, SkipForward, RotateCcw, PictureInPicture } from 'lucide-react';

export const TimerControls: React.FC = () => {
  const {
    isRunning,
    toggleTimer,
    skipPhase,
    resetTimer,
    secondsRemaining,
    flowSecondsElapsed,
    mode,
    phase,
    focusMinutes,
    shortBreakMinutes,
    longBreakMinutes,
  } = useTimerStore();

  const hiddenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hiddenVideoRef = useRef<HTMLVideoElement | null>(null);

  // Modern Document PiP API with Canvas Fallback
  const handleTogglePiP = async () => {
    if (typeof window === 'undefined') return;

    // 1. Try Document Picture-in-Picture API (Chrome 116+)
    if ('documentPictureInPicture' in window) {
      try {
        const pipWin = await (window as any).documentPictureInPicture.requestWindow({
          width: 320,
          height: 180,
        });

        // Copy styles
        [...document.styleSheets].forEach((styleSheet) => {
          try {
            const cssRules = [...styleSheet.cssRules].map((rule) => rule.cssText).join('');
            const style = document.createElement('style');
            style.textContent = cssRules;
            pipWin.document.head.appendChild(style);
          } catch (e) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.type = styleSheet.type;
            link.media = styleSheet.media.mediaText;
            link.href = (styleSheet as any).href;
            pipWin.document.head.appendChild(link);
          }
        });

        const container = pipWin.document.createElement('div');
        container.style.display = 'flex';
        container.style.flexDirection = 'column';
        container.style.alignItems = 'center';
        container.style.justifyContent = 'center';
        container.style.height = '100vh';
        container.style.backgroundColor = '#0d1117';
        container.style.color = '#ffffff';
        container.style.fontFamily = 'monospace';

        const timeNode = pipWin.document.createElement('h1');
        timeNode.style.fontSize = '3.5rem';
        timeNode.style.fontWeight = 'bold';
        timeNode.innerText = formatTime(mode === 'flow' ? flowSecondsElapsed : secondsRemaining);

        container.appendChild(timeNode);
        pipWin.document.body.appendChild(container);

        // Update time node on interval
        const timerId = setInterval(() => {
          if (pipWin.closed) {
            clearInterval(timerId);
            return;
          }
          const current = useTimerStore.getState();
          timeNode.innerText = formatTime(
            current.mode === 'flow' ? current.flowSecondsElapsed : current.secondsRemaining
          );
        }, 500);

        return;
      } catch (err) {
        console.warn('Document PiP request failed, falling back to Canvas stream:', err);
      }
    }

    // 2. Fallback: Canvas to Video Stream PiP
    if (!hiddenCanvasRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 250;
      hiddenCanvasRef.current = canvas;
    }

    const canvas = hiddenCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw background and text
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#e5a528';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('TENPO FOCUS', 20, 40);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 72px monospace';
    const timeStr = formatTime(mode === 'flow' ? flowSecondsElapsed : secondsRemaining);
    ctx.fillText(timeStr, 40, 150);

    if (!hiddenVideoRef.current) {
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      hiddenVideoRef.current = video;
    }

    const video = hiddenVideoRef.current;
    if ((canvas as any).captureStream) {
      video.srcObject = (canvas as any).captureStream(10);
      await video.play();
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    }
  };

  const getButtonLabel = () => {
    if (isRunning) return 'PAUSE';
    if (mode === 'flow') {
      return flowSecondsElapsed > 0 ? 'RESUME FLOW' : 'START FLOW';
    }
    if (phase === 'short_break') {
      const isPaused = secondsRemaining < shortBreakMinutes * 60;
      return isPaused ? 'RESUME BREAK' : 'START BREAK';
    }
    if (phase === 'long_break') {
      const isPaused = secondsRemaining < longBreakMinutes * 60;
      return isPaused ? 'RESUME BREAK' : 'START BREAK';
    }
    const isPaused = secondsRemaining < focusMinutes * 60;
    return isPaused ? 'RESUME FOCUS' : 'START FOCUS';
  };

  return (
    <div className="w-full max-w-sm flex items-center justify-between gap-3 mx-auto">
      {/* Reset Button */}
      <button
        onClick={resetTimer}
        className="h-11 w-11 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full bg-white/[0.08] hover:bg-white/[0.14] active:scale-95 text-white/80 hover:text-white border border-white/10 backdrop-blur-xl shadow-lg transition-[transform,background-color,border-color,color] duration-fast ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring"
        title="Reset Timer (Esc)"
        aria-label="Reset timer"
      >
        <RotateCcw size={18} />
      </button>

      {/* Main Play / Pause Hero Button (Owns the radiant gold accent) */}
      <button
        onClick={toggleTimer}
        className={`h-12 flex-1 rounded-full font-bold text-xs sm:text-sm tracking-wider inline-flex items-center justify-center gap-2.5 transition-[transform,background-color,border-color,box-shadow,color] duration-fast ease-spring active:scale-95 shadow-2xl border outline-none focus-visible:ring-2 focus-visible:ring-ring leading-none ${
          isRunning
            ? 'bg-amber-500/20 hover:bg-amber-500/25 text-amber-200 border-amber-400/40 shadow-amber-500/20'
            : 'bg-primary hover:bg-primary-hover text-primary-foreground border-primary/50 shadow-[0_0_35px_var(--primary-muted)]'
        } backdrop-blur-2xl`}
        title="Start or Pause (Space)"
        aria-label={isRunning ? 'Pause timer' : getButtonLabel()}
      >
        {isRunning ? (
          <>
            <Pause size={18} className="fill-current" />
            <span className="tracking-wider">PAUSE</span>
            <kbd className="inline-flex items-center justify-center text-[10px] uppercase font-mono font-medium px-2 py-0.5 rounded-md bg-black/30 text-amber-200/90 border border-white/20 shadow-sm leading-none">
              Space
            </kbd>
          </>
        ) : (
          <>
            <Play size={18} className="fill-current ml-0.5" />
            <span className="tracking-wider">{getButtonLabel()}</span>
            <kbd className="inline-flex items-center justify-center text-[10px] uppercase font-mono font-medium px-2 py-0.5 rounded-md bg-black/20 text-primary-foreground/90 border border-black/20 shadow-sm leading-none">
              Space
            </kbd>
          </>
        )}
      </button>

      {/* Skip Phase Button */}
      <button
        onClick={skipPhase}
        className="h-11 w-11 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full bg-white/[0.08] hover:bg-white/[0.14] active:scale-95 text-white/80 hover:text-white border border-white/10 backdrop-blur-xl shadow-lg transition-[transform,background-color,border-color,color] duration-fast ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring"
        title="Skip to next phase"
        aria-label="Skip phase"
      >
        <SkipForward size={18} />
      </button>

      {/* Picture-in-Picture Button */}
      <button
        onClick={handleTogglePiP}
        className="h-11 w-11 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full bg-white/[0.08] hover:bg-white/[0.14] active:scale-95 text-white/80 hover:text-white border border-white/10 backdrop-blur-xl shadow-lg transition-[transform,background-color,border-color,color] duration-fast ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring"
        title="Pop out Floating Mini-Player (PiP)"
        aria-label="Picture in picture"
      >
        <PictureInPicture size={18} />
      </button>
    </div>
  );
};
