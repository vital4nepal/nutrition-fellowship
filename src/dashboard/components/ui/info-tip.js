import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Info } from 'lucide-react';

const EDGE = 8;

// An info icon with a short tooltip. Mouse hover and keyboard focus show it, a tap toggles it,
// and Escape, blur or a tap outside hide it.
const InfoTip = ({ label, children }) => {
  const id = useId();
  const root = useRef(null);
  const tip = useRef(null);
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const visible = pinned || hovered;

  // Center the tip under the icon, then slide it back inside the viewport.
  useLayoutEffect(() => {
    const el = tip.current;
    if (!visible || !el) return;
    el.style.transform = 'translateX(-50%)';
    const { left, right } = el.getBoundingClientRect();
    const max = document.documentElement.clientWidth - EDGE;
    const dx = left < EDGE ? EDGE - left : right > max ? max - right : 0;
    el.style.transform = `translateX(calc(-50% + ${dx}px))`;
  }, [visible]);

  useEffect(() => {
    if (!visible) return undefined;
    const close = () => {
      setPinned(false);
      setHovered(false);
    };
    const onKey = (event) => event.key === 'Escape' && close();
    const onPointerDown = (event) => !root.current?.contains(event.target) && close();
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [visible]);

  const onClick = () => {
    if (pinned || hovered) {
      setPinned(false);
      setHovered(false);
    } else {
      setPinned(true);
    }
  };

  return (
    <span
      ref={root}
      className="relative inline-flex"
      onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={(event) => event.pointerType === 'mouse' && setHovered(false)}
      onBlur={(event) => !root.current?.contains(event.relatedTarget) && setPinned(false)}
    >
      <button
        type="button"
        aria-label={`About ${label}`}
        aria-describedby={id}
        onClick={onClick}
        onFocus={(event) => event.target.matches(':focus-visible') && setPinned(true)}
        className="-my-3 flex h-11 w-11 shrink-0 items-center justify-center text-green transition-colors hover:text-deep"
      >
        <Info className="h-5 w-5" aria-hidden="true" />
      </button>
      <span
        ref={tip}
        id={id}
        role="tooltip"
        className={`absolute left-1/2 top-full z-30 mt-1 w-max max-w-[min(20rem,calc(100vw_-_2rem))] bg-ink px-3 py-2 text-sm text-paper ${
          visible ? '' : 'hidden'
        }`}
      >
        {children}
      </span>
    </span>
  );
};

export default InfoTip;
