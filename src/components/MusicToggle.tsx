import { Volume2, VolumeX } from 'lucide-react';

interface MusicToggleProps {
  isPlaying: boolean;
  isMuted: boolean;
  onToggle: () => void;
}

export function MusicToggle({ isPlaying, isMuted, onToggle }: MusicToggleProps) {
  const active = isPlaying && !isMuted;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      aria-label={active ? 'Mute romantic background music' : 'Play romantic background music'}
      title={active ? 'Mute music' : 'Play music'}
      className="fixed top-4 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-ivory/85 px-4 py-2 text-sm text-burgundy backdrop-blur-md transition-all duration-200 hover:bg-ivory hover:text-burgundy-deep border border-dusty-rose/45 shadow-[0_6px_22px_-8px_rgba(112,67,75,0.22)] whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
    >
      {active ? (
        <Volume2 className="h-4 w-4 shrink-0" strokeWidth={1.7} />
      ) : (
        <VolumeX className="h-4 w-4 shrink-0" strokeWidth={1.7} />
      )}
      <span className="font-serif text-[15px] tracking-wide">
        {active ? 'Sound on' : isPlaying ? 'Muted' : 'Play music'}
      </span>
    </button>
  );
}
