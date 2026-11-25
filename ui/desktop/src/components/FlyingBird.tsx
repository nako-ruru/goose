import { Bird1, Bird2, Bird3, Bird4, Bird5, Bird6 } from './icons';

interface FlyingBirdProps {
  className?: string;
  cycleInterval?: number; // milliseconds per frame
}

const birdFrames = [Bird1, Bird2, Bird3, Bird4, Bird5, Bird6];

export default function FlyingBird({ className = '', cycleInterval = 150 }: FlyingBirdProps) {
  const frameSec = cycleInterval / 1000;
  const totalSec = frameSec * birdFrames.length;
  const SpacerFrame = birdFrames[0];

  // Six frames stay mounted; CSS opacity + steps() cycles them via
  // animation-delay. No setInterval, no React state updates, no DOM rebuilds.
  // The first frame is static (invisible) to size the container from the SVG's
  // own intrinsic dimensions; the rest are stacked on top with absolute.
  // --bird-total carries the cycle length so duration lives in CSS.
  return (
    <div
      className={`relative inline-block ${className}`}
      style={{ ['--bird-total' as any]: `${totalSec}s` }}
    >
      <SpacerFrame className="invisible" />
      {birdFrames.map((Frame, index) => (
        <span
          key={index}
          className="bird-frame absolute inset-0"
          style={{ animationDelay: `${(index * frameSec).toFixed(3)}s` }}
        >
          <Frame className="w-full h-full" />
        </span>
      ))}
    </div>
  );
}
