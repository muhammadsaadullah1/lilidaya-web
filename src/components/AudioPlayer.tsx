import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Mic } from 'lucide-react';
import { formatDuration } from '../lib/utils';

export default function AudioPlayer({
  src,
  duration,
  title = 'Voice note',
}: {
  src: string;
  duration?: number;
  title?: string;
}) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setPlaying(false);
    return () => {
      ref.current?.pause();
    };
  }, [src]);

  const toggle = () => {
    const audio = ref.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
    } else {
      audio.play().catch(() => setPlaying(false));
    }
  };

  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-white/[0.06] bg-ink-card p-4">
      <button
        onClick={toggle}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sakura text-ink transition hover:bg-sakura-light active:scale-95"
        aria-label={playing ? 'Pause' : 'Play'}
      >
        {playing ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-cream">{title}</p>
        <p className="mt-0.5 text-xs text-faint">{formatDuration(duration)}</p>
      </div>
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sakura/10 text-sakura">
        <Mic size={14} />
      </div>
      <audio
        ref={ref}
        src={src}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        preload="metadata"
      />
    </div>
  );
}
