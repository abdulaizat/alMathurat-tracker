import type { ReactNode } from 'react';

export function AtmosphericBg({ slot }: { slot: 'subuh' | 'asar' }): ReactNode {
  const stars = [
    { top: '90px', left: '12%' },
    { top: '150px', left: '30%' },
    { top: '80px', left: '55%' },
    { top: '210px', left: '72%' },
    { top: '140px', left: '84%' }
  ];
  return (
    <div className="atmospheric-bg" aria-hidden="true" data-slot={slot}>
      <div className="sky-orb" />
      {slot === 'subuh' ? (
        <>
          <div className="cloud cloud-a drift" />
          <div className="cloud cloud-b drift" />
        </>
      ) : (
        stars.map((style, index) => (
          <span
            key={index}
            className="sky-star twinkle"
            style={{ top: style.top, left: style.left, animationDelay: `${index * 0.4}s` }}
          />
        ))
      )}
    </div>
  );
}
