import { posterSrc, videoSrc } from '../data/gymMedia';

/** The coach's demonstration videos: first one loops silently, sound on demand. */
export function ExerciseVideos({ videos, title }: { videos: string[]; title: string }) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <div className={videos.length > 1 ? 'grid grid-cols-2 gap-3' : 'mx-auto max-w-[320px]'}>
      {videos.map((name, i) => {
        const autoPlay = i === 0 && !still;
        return (
          <video
            key={name}
            src={videoSrc(name)}
            poster={posterSrc(name)}
            controls
            muted
            loop
            playsInline
            autoPlay={autoPlay}
            preload={autoPlay ? 'auto' : 'none'}
            aria-label={`فيديو أداء ${title}${videos.length > 1 ? ` ${i + 1}` : ''}`}
            className="aspect-[9/16] w-full rounded-xl border border-slate-800 bg-[#0A101D] object-cover"
          />
        );
      })}
    </div>
  );
}
