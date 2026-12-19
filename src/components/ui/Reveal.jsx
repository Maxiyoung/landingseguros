import { useEffect, useRef } from 'react';

const DELAY_CLASSES = {
  0: '',
  75: 'delay-75',
  100: 'delay-100',
  150: 'delay-150',
  200: 'delay-200',
  300: 'delay-300'
};

export default function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top <= window.innerHeight) return;

    el.classList.remove('reveal-visible');

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.classList.add('reveal-visible');
          observer.disconnect();
        }
      },
      { threshold: 0.02, rootMargin: '0px 0px 40px 0px' }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      el.classList.add('reveal-visible');
    };
  }, []);

  const delayClass = DELAY_CLASSES[delay] ?? '';

  return (
    <div
      ref={ref}
      className={`reveal reveal-visible ${delayClass} ${className}`.trim()}
    >
      {children}
    </div>
  );
}
