import { Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 py-16', className)}>
      <Loader2 className="h-7 w-7 animate-spin text-sakura" />
      {label && <p className="text-sm text-muted">{label}</p>}
    </div>
  );
}

export function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink">
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-3xl border-2 border-sakura/30 bg-sakura/10 text-3xl">
          🌸
        </div>
        <Loader2 className="h-5 w-5 animate-spin text-sakura" />
      </div>
    </div>
  );
}
