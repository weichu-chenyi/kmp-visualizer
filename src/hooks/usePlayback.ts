import { useCallback, useEffect, useRef, useState } from 'react';

export function usePlayback(length: number, identity: string, shouldPause?: (index: number) => boolean, keyboard = true, initialIndex = 0) {
  const [index, setIndex] = useState(initialIndex);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const previousIdentity = useRef(identity);
  useEffect(() => { if (previousIdentity.current !== identity) { setPlaying(false); setIndex(0); previousIdentity.current = identity; } }, [identity]);
  const seek = useCallback((n: number) => { setPlaying(false); setIndex(Math.max(0, Math.min(length - 1, n))); }, [length]);
  const forward = useCallback(() => { setPlaying(false); setIndex(i => Math.min(length - 1, i + 1)); }, [length]);
  const back = useCallback(() => { setPlaying(false); setIndex(i => Math.max(0, i - 1)); }, []);
  const toggle = useCallback(() => {
    if (index >= length - 1) { setIndex(0); setPlaying(true); } else setPlaying(p => !p);
  }, [index, length]);
  useEffect(() => {
    if (!playing) return;
    if (index >= length - 1) { setPlaying(false); return; }
    const timer = window.setTimeout(() => {
      const next = Math.min(index + 1, length - 1);
      setIndex(next);
      if (shouldPause?.(next) || next === length - 1) setPlaying(false);
    }, 950 / speed);
    return () => window.clearTimeout(timer);
  }, [playing, index, length, speed, shouldPause]);
  useEffect(() => {
    if (!keyboard) return;
    const handler = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest('input, textarea, select, a, summary') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ' && el.closest('button')) return;
      if ([' ', 'ArrowRight', 'ArrowLeft', 'Home'].includes(e.key)) e.preventDefault();
      if (e.key === ' ') toggle();
      if (e.key === 'ArrowRight') forward();
      if (e.key === 'ArrowLeft') back();
      if (e.key === 'Home') seek(0);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [keyboard, toggle, forward, back, seek]);
  return { index: Math.min(index, length - 1), playing, speed, setSpeed, seek, forward, back, toggle };
}
export type Playback = ReturnType<typeof usePlayback>;
