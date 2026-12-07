import { useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { useMotionValueEvent, useSpring, motionValue, type MotionValue } from 'motion/react';

function StoryRail({ progress }: { progress: MotionValue<number> }) {
  const position = useSpring(progress, { stiffness: 180, damping: 32, mass: 0.25 });
  const line = useRef<SVGPathElement>(null);
  useMotionValueEvent(position, 'change', value => {
    if (line.current) line.current.style.strokeDashoffset = String(1 - value);
  });
  return (
    <svg viewBox="0 0 600 4" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 2h600" />
      <path ref={line} className="exp-rail-progress" d="M0 2h600" pathLength={1} style={{ strokeDashoffset: 1 - progress.get() }} />
    </svg>
  );
}

export function mountStoryMotion(host: HTMLElement, initialProgress: number) {
  // A shared value updates the SVG stroke without rendering the story controls on scroll.
  const progress = motionValue(initialProgress);
  const root = createRoot(host);
  root.render(<StoryRail progress={progress} />);
  return {
    update(value: number) { progress.set(value); },
    destroy() { root.unmount(); progress.destroy(); },
  };
}
