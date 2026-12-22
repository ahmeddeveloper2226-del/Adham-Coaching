import { useEffect, useState } from 'react';
import { Dumbbell } from 'lucide-react';
import { MachineAsset } from '../data/workoutPlan';
import { IMAGE_FOCUS } from '../data/gymMedia';
import { useMachineImage } from '../hooks/useMachineImage';

interface MachineVisualProps {
  machine: MachineAsset;
  className?: string;
  compact?: boolean;
}

export function MachineVisual({
  machine,
  className = '',
  compact = false,
}: MachineVisualProps) {
  const src = useMachineImage(machine.image);
  const [imgError, setImgError] = useState(false);
  const [tall, setTall] = useState(false);
  useEffect(() => setImgError(false), [src]);
  // Phone photos are shown whole in the detail view, cropped on the cards
  const whole = tall && !compact;

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-800/90 bg-[#0A101D] ${className}`}
    >
      {src === null ? null : src && !imgError ? (
        <img
          src={src}
          alt={`${machine.nameAr} - ${machine.nameEn}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          onLoad={(e) =>
            setTall(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth * 1.2)
          }
          style={{ objectPosition: IMAGE_FOCUS[src] }}
          className={`h-full w-full ${whole ? 'max-h-[65vh] object-contain' : 'object-cover'} transition-transform duration-300 ease-out group-hover:scale-[1.03]`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0F172A] to-[#070B14] p-4 text-center">
          <Dumbbell className="h-8 w-8 text-sky-400" strokeWidth={1.6} />
          <span className="text-xs font-semibold text-slate-200">
            {machine.nameAr}
          </span>
        </div>
      )}

      {/* Measured contrast scrim for overlaid machine title */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: compact
            ? 'linear-gradient(180deg, rgba(7,11,20,0.05) 35%, rgba(7,11,20,0.88) 100%)'
            : 'linear-gradient(180deg, rgba(7,11,20,0.08) 40%, rgba(7,11,20,0.92) 100%)',
        }}
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-slate-100">
            {machine.nameAr}
          </p>
          {!compact && (
            <p className="font-en truncate text-[11px] text-sky-300/90">
              {machine.nameEn}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
