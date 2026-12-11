import { cn } from '../lib/utils';

export default function Avatar({
  letter,
  size = 'md',
  tone = 'sakura',
}: {
  letter: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  tone?: 'sakura' | 'lavender';
}) {
  const sizes = {
    sm: 'h-9 w-9 text-sm',
    md: 'h-11 w-11 text-base',
    lg: 'h-14 w-14 text-xl',
    xl: 'h-20 w-20 text-3xl',
  };
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full font-bold',
        sizes[size],
        tone === 'sakura' ? 'bg-sakura/15 text-sakura' : 'bg-lavender/15 text-lavender',
      )}
    >
      {letter}
    </div>
  );
}
