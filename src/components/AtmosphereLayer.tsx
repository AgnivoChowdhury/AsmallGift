import React from 'react';

interface PetalConfig {
  id: number;
  left: string;
  size: number;
  delay: string;
  duration: string;
  sway: string;
  driftEnd: string;
  opacity: number;
  color: string;
  variant: 0 | 1 | 2;
}

interface FloatingHeartConfig {
  id: number;
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
  drift: string;
}

// Curated, uncrowded petal choreography (gentle & airy, never overwhelming)
const PETALS: PetalConfig[] = [
  { id: 1, left: '6%', size: 15, delay: '0s', duration: '19s', sway: '36px', driftEnd: '-22px', opacity: 0.62, color: '#E9C5C7', variant: 0 },
  { id: 2, left: '19%', size: 11, delay: '5.5s', duration: '22s', sway: '-28px', driftEnd: '20px', opacity: 0.48, color: '#F2D6D9', variant: 1 },
  { id: 3, left: '34%', size: 17, delay: '2.2s', duration: '24s', sway: '44px', driftEnd: '-16px', opacity: 0.56, color: '#DFB1B3', variant: 2 },
  { id: 4, left: '52%', size: 12, delay: '9.0s', duration: '21s', sway: '-34px', driftEnd: '24px', opacity: 0.45, color: '#F5DDE0', variant: 0 },
  { id: 5, left: '68%', size: 16, delay: '3.8s', duration: '25s', sway: '32px', driftEnd: '-28px', opacity: 0.58, color: '#E7BCBF', variant: 1 },
  { id: 6, left: '83%', size: 13, delay: '11.4s', duration: '20s', sway: '-40px', driftEnd: '12px', opacity: 0.5, color: '#F0CFD3', variant: 2 },
  { id: 7, left: '92%', size: 14, delay: '7.1s', duration: '23s', sway: '-26px', driftEnd: '-18px', opacity: 0.52, color: '#DCADAF', variant: 0 },
  { id: 8, left: '13%', size: 13, delay: '13.5s', duration: '26s', sway: '30px', driftEnd: '18px', opacity: 0.44, color: '#F3D8DB', variant: 2 },
  { id: 9, left: '74%', size: 11, delay: '15.2s', duration: '22s', sway: '-32px', driftEnd: '-10px', opacity: 0.42, color: '#E8C2C4', variant: 0 },
];

const HEARTS: FloatingHeartConfig[] = [
  { id: 1, left: '18%', top: '76%', size: 12, delay: '1s', duration: '11s', drift: '14px' },
  { id: 2, left: '80%', top: '68%', size: 10, delay: '4.5s', duration: '12.5s', drift: '-12px' },
  { id: 3, left: '62%', top: '84%', size: 11, delay: '7.5s', duration: '10.5s', drift: '10px' },
];

function PetalSvg({ color, variant }: { color: string; variant: 0 | 1 | 2 }) {
  if (variant === 1) {
    return (
      <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
        <path
          d="M12 2C7.8 4.4 4.2 9.4 5.2 15.2C5.9 19.3 8.8 21.8 12.2 21.8C16.1 21.8 19.2 18.4 18.8 13.4C18.5 9.1 15.7 4.7 12 2Z"
          fill={color}
          fillOpacity="0.88"
        />
        <path
          d="M12 3.5C11.2 9.2 11.4 15.5 12.1 20.5"
          stroke="#C89396"
          strokeWidth="0.6"
          strokeOpacity="0.4"
          fill="none"
        />
      </svg>
    );
  }
  if (variant === 2) {
    return (
      <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
        <path
          d="M13 2.5C6.8 3.2 2.8 8.8 4.2 15.1C5.2 19.5 9.4 22.1 13.6 20.8C18.2 19.3 20.5 14 19.2 9.1C18.4 5.8 16.1 2.2 13 2.5Z"
          fill={color}
          fillOpacity="0.84"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
      <path
        d="M12 2.2C16.4 4.8 19.8 9.6 18.4 15.5C17.4 19.5 14.3 21.6 11.4 21.4C7.5 21.1 4.6 17.5 5.4 12.5C6 8.3 8.4 4.4 12 2.2Z"
        fill={color}
        fillOpacity="0.9"
      />
      <path
        d="M12.1 4C12.7 9.8 12.4 15.2 11.5 20.2"
        stroke="#C58F92"
        strokeWidth="0.55"
        strokeOpacity="0.35"
        fill="none"
      />
    </svg>
  );
}

interface AtmosphereLayerProps {
  showHearts?: boolean;
  density?: 'full' | 'subtle';
}

export function AtmosphereLayer({ showHearts = true, density = 'full' }: AtmosphereLayerProps) {
  const visiblePetals = density === 'subtle' ? PETALS.slice(0, 5) : PETALS;

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-10"
      aria-hidden="true"
    >
      {visiblePetals.map((petal) => (
        <div
          key={petal.id}
          className="animate-petal absolute -top-8"
          style={
            {
              left: petal.left,
              width: petal.size,
              height: petal.size,
              animationDuration: petal.duration,
              animationDelay: petal.delay,
              '--petal-sway': petal.sway,
              '--petal-drift-end': petal.driftEnd,
              '--petal-opacity': String(density === 'subtle' ? petal.opacity * 0.65 : petal.opacity),
            } as React.CSSProperties
          }
        >
          <PetalSvg color={petal.color} variant={petal.variant} />
        </div>
      ))}

      {showHearts &&
        HEARTS.map((heart) => (
          <div
            key={heart.id}
            className="animate-heart-float absolute opacity-0 text-dusty-rose"
            style={
              {
                left: heart.left,
                top: heart.top,
                width: heart.size,
                height: heart.size,
                '--heart-duration': heart.duration,
                '--heart-drift': heart.drift,
                animationDelay: heart.delay,
              } as React.CSSProperties
            }
          >
            <svg viewBox="0 0 24 24" className="w-full h-full fill-current">
              <path d="M12 20.6l-1.15-1.05C5.6 14.8 2.5 12 2.5 8.5A4.75 4.75 0 0 1 7.25 3.75c1.9 0 3.63.9 4.75 2.33a6.03 6.03 0 0 1 4.75-2.33A4.75 4.75 0 0 1 21.5 8.5c0 3.5-3.1 6.3-8.35 11.05L12 20.6z" />
            </svg>
          </div>
        ))}
    </div>
  );
}
