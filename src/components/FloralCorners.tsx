import { SCENE_ASSETS } from '../config/letterPages';

interface FloralCornersProps {
  variant?: 'all' | 'diagonal' | 'bottom';
  opacityClass?: string;
}

export function FloralCorners({ variant = 'all', opacityClass = 'opacity-85' }: FloralCornersProps) {
  const showTopLeft = variant === 'all' || variant === 'diagonal';
  const showBottomRight = variant === 'all' || variant === 'diagonal' || variant === 'bottom';
  const showTopRight = variant === 'all';
  const showBottomLeft = variant === 'all' || variant === 'bottom';

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
      {showTopLeft && (
        <img
          src={SCENE_ASSETS.floralCorner}
          alt=""
          referrerPolicy="no-referrer"
          className={`absolute -top-4 -left-4 w-44 sm:w-64 md:w-80 lg:w-96 mix-blend-multiply transition-opacity duration-700 ${opacityClass}`}
        />
      )}

      {showTopRight && (
        <img
          src={SCENE_ASSETS.floralCorner}
          alt=""
          referrerPolicy="no-referrer"
          className={`absolute -top-5 -right-5 w-40 sm:w-56 md:w-72 lg:w-80 mix-blend-multiply -scale-x-100 opacity-65 transition-opacity duration-700`}
        />
      )}

      {showBottomLeft && (
        <img
          src={SCENE_ASSETS.floralCorner}
          alt=""
          referrerPolicy="no-referrer"
          className={`absolute -bottom-5 -left-5 w-36 sm:w-52 md:w-64 lg:w-72 mix-blend-multiply -scale-y-100 opacity-65 transition-opacity duration-700`}
        />
      )}

      {showBottomRight && (
        <img
          src={SCENE_ASSETS.floralCorner}
          alt=""
          referrerPolicy="no-referrer"
          className={`absolute -bottom-4 -right-4 w-44 sm:w-64 md:w-80 lg:w-96 mix-blend-multiply -scale-x-100 -scale-y-100 transition-opacity duration-700 ${opacityClass}`}
        />
      )}
    </div>
  );
}
