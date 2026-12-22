import React, { useEffect, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export type KancilPose = 'waving' | 'pointing' | 'thinking' | 'cheering' | 'sleeping';
export type KancilReaction = 'idle' | 'correct' | 'wrong';

interface KancilMascotProps {
  pose?: KancilPose;
  reaction?: KancilReaction;
  size?: number;
  className?: string;
  onClick?: () => void;
}

export const KancilMascot: React.FC<KancilMascotProps> = ({
  pose = 'waving',
  reaction = 'idle',
  size = 128,
  className = '',
  onClick,
}) => {
  const reducedMotion = useReducedMotion();
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    if (reducedMotion || pose === 'sleeping') return;
    let blinkTimeout: number | null = null;
    let nextBlinkTimeout: number | null = null;

    const scheduleBlink = () => {
      const waitMs = 2800 + Math.random() * 2200;
      nextBlinkTimeout = window.setTimeout(() => {
        setIsBlinking(true);
        blinkTimeout = window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 150);
      }, waitMs);
    };

    scheduleBlink();
    return () => {
      if (blinkTimeout !== null) window.clearTimeout(blinkTimeout);
      if (nextBlinkTimeout !== null) window.clearTimeout(nextBlinkTimeout);
    };
  }, [pose, reducedMotion]);

  const effectivePose: KancilPose =
    reaction === 'correct'
      ? 'cheering'
      : reaction === 'wrong'
      ? 'thinking'
      : pose;

  const isScratchingHead = reaction === 'wrong';
  const isSleeping = effectivePose === 'sleeping';
  const isCheering = effectivePose === 'cheering';

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      aria-label={`Kancil the mousedeer mascot (${effectivePose})`}
      className={`inline-flex items-center justify-center select-none ${
        onClick ? 'cursor-pointer hover:scale-105 transition-transform' : ''
      } ${!reducedMotion && isCheering ? 'animate-bounce' : ''} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 140 140"
        width={size}
        height={size}
        className="overflow-visible drop-shadow-[0_4px_0_rgba(29,36,51,0.16)]"
      >
        <ellipse cx="70" cy="126" rx="34" ry="7" fill="#1d2433" opacity="0.16" />

        {/* Tiny Explorer Backpack */}
        <g transform={isSleeping ? 'translate(8, 12) rotate(12 40 80)' : undefined}>
          <rect
            x="24"
            y="68"
            width="28"
            height="34"
            rx="10"
            fill="#2f8f4e"
            stroke="#1d2433"
            strokeWidth="3"
          />
          <rect
            x="24"
            y="68"
            width="28"
            height="13"
            rx="7"
            fill="#47aa65"
            stroke="#1d2433"
            strokeWidth="2.5"
          />
          <rect
            x="34"
            y="77"
            width="8"
            height="7"
            rx="2"
            fill="#e8a317"
            stroke="#1d2433"
            strokeWidth="2"
          />
        </g>

        <path
          d="M42 96 Q30 92 33 84 Q42 86 46 92"
          fill="#c47a3c"
          stroke="#1d2433"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {isSleeping ? (
          <g>
            <ellipse
              cx="68"
              cy="106"
              rx="32"
              ry="20"
              fill="#d58b46"
              stroke="#1d2433"
              strokeWidth="3"
            />
            <ellipse cx="72" cy="112" rx="18" ry="10" fill="#fbf4e4" opacity="0.9" />
            <ellipse cx="48" cy="118" rx="8" ry="4.5" fill="#463529" stroke="#1d2433" strokeWidth="2.5" />
            <ellipse cx="86" cy="119" rx="8" ry="4.5" fill="#463529" stroke="#1d2433" strokeWidth="2.5" />
          </g>
        ) : (
          <g>
            <path d="M54 96 L52 120" stroke="#1d2433" strokeWidth="7" strokeLinecap="round" />
            <path d="M54 96 L52 118" stroke="#c47a3c" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="52" cy="122" rx="5.5" ry="3.5" fill="#3a2d24" stroke="#1d2433" strokeWidth="2" />

            <path d="M84 96 L86 120" stroke="#1d2433" strokeWidth="7" strokeLinecap="round" />
            <path d="M84 96 L86 118" stroke="#c47a3c" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="86" cy="122" rx="5.5" ry="3.5" fill="#3a2d24" stroke="#1d2433" strokeWidth="2" />

            <path
              d="M44 82 C44 64, 94 64, 94 84 C94 104, 86 110, 69 110 C52 110, 44 102, 44 82 Z"
              fill="#d58b46"
              stroke="#1d2433"
              strokeWidth="3"
            />
            <ellipse cx="71" cy="91" rx="14" ry="15" fill="#fbf4e4" />
            <path
              d="M53 71 Q60 88 53 102"
              fill="none"
              stroke="#2f8f4e"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Traveller's Scarf */}
        <g transform={isSleeping ? 'translate(10, 14)' : undefined}>
          <path
            d="M48 70 Q32 76 28 89 Q37 92 46 84 Z"
            fill="#e2552d"
            stroke="#1d2433"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M33 85 L38 80" stroke="#e8a317" strokeWidth="2.5" strokeLinecap="round" />
          <rect
            x="48"
            y="64"
            width="42"
            height="13"
            rx="6.5"
            fill="#e2552d"
            stroke="#1d2433"
            strokeWidth="2.8"
          />
          <path
            d="M58 65 L56 76 M72 65 L70 76"
            stroke="#e8a317"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>

        {!isSleeping && (
          <>
            {effectivePose === 'waving' && (
              <g>
                <path d="M48 78 Q31 66 28 51" fill="none" stroke="#1d2433" strokeWidth="9" strokeLinecap="round" />
                <path d="M48 78 Q31 66 28 51" fill="none" stroke="#d58b46" strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="27" cy="49" r="4.5" fill="#3a2d24" stroke="#1d2433" strokeWidth="2" />
              </g>
            )}

            {effectivePose === 'cheering' && (
              <g>
                <path d="M48 76 Q30 58 32 42" fill="none" stroke="#1d2433" strokeWidth="9" strokeLinecap="round" />
                <path d="M48 76 Q30 58 32 42" fill="none" stroke="#d58b46" strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="32" cy="41" r="4.5" fill="#3a2d24" stroke="#1d2433" strokeWidth="2" />
              </g>
            )}

            {(effectivePose === 'pointing' || effectivePose === 'thinking') && (
              <g>
                <path d="M49 80 Q39 90 46 96" fill="none" stroke="#1d2433" strokeWidth="8.5" strokeLinecap="round" />
                <path d="M49 80 Q39 90 46 96" fill="none" stroke="#d58b46" strokeWidth="4" strokeLinecap="round" />
              </g>
            )}

            {effectivePose === 'pointing' && (
              <g>
                <path d="M90 78 Q108 74 119 69" fill="none" stroke="#1d2433" strokeWidth="9" strokeLinecap="round" />
                <path d="M90 78 Q108 74 119 69" fill="none" stroke="#d58b46" strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="121" cy="68" r="4.5" fill="#3a2d24" stroke="#1d2433" strokeWidth="2" />
              </g>
            )}

            {effectivePose === 'cheering' && (
              <g>
                <path d="M90 76 Q108 58 106 42" fill="none" stroke="#1d2433" strokeWidth="9" strokeLinecap="round" />
                <path d="M90 76 Q108 58 106 42" fill="none" stroke="#d58b46" strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="106" cy="41" r="4.5" fill="#3a2d24" stroke="#1d2433" strokeWidth="2" />
              </g>
            )}

            {effectivePose === 'thinking' && (
              <g>
                <path
                  d={isScratchingHead ? 'M90 74 Q106 52 94 36' : 'M90 78 Q98 68 85 60'}
                  fill="none"
                  stroke="#1d2433"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                />
                <path
                  d={isScratchingHead ? 'M90 74 Q106 52 94 36' : 'M90 78 Q98 68 85 60'}
                  fill="none"
                  stroke="#d58b46"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <circle
                  cx={isScratchingHead ? 93 : 84}
                  cy={isScratchingHead ? 35 : 59}
                  r="4.2"
                  fill="#3a2d24"
                  stroke="#1d2433"
                  strokeWidth="2"
                />
              </g>
            )}

            {effectivePose === 'waving' && (
              <g>
                <path d="M90 80 Q97 90 91 96" fill="none" stroke="#1d2433" strokeWidth="8.5" strokeLinecap="round" />
                <path d="M90 80 Q97 90 91 96" fill="none" stroke="#d58b46" strokeWidth="4" strokeLinecap="round" />
              </g>
            )}
          </>
        )}

        <g transform={isSleeping ? 'translate(16, 30) rotate(10 70 50)' : undefined}>
          <g>
            <ellipse cx="45" cy="28" rx="9" ry="15" transform="rotate(-18 45 28)" fill="#d58b46" stroke="#1d2433" strokeWidth="3" />
            <ellipse cx="45" cy="29" rx="4.5" ry="9" transform="rotate(-18 45 29)" fill="#f3b692" />
          </g>
          <g>
            <ellipse cx="93" cy="28" rx="9" ry="15" transform="rotate(18 93 28)" fill="#d58b46" stroke="#1d2433" strokeWidth="3" />
            <ellipse cx="93" cy="29" rx="4.5" ry="9" transform="rotate(18 93 29)" fill="#f3b692" />
          </g>

          <path
            d="M40 46 C40 27, 98 27, 98 46 C98 63, 86 70, 69 70 C52 70, 40 63, 40 46 Z"
            fill="#df9652"
            stroke="#1d2433"
            strokeWidth="3"
          />

          <path d="M52 54 C52 44, 86 44, 86 54 C86 64, 78 69, 69 69 C60 69, 52 64, 52 54 Z" fill="#fbf4e4" />
          <path d="M65 34 L69 47 L73 34" fill="#fbf4e4" opacity="0.7" />

          <ellipse cx="49" cy="54" rx="4.5" ry="2.8" fill="#e2552d" opacity="0.35" />
          <ellipse cx="89" cy="54" rx="4.5" ry="2.8" fill="#e2552d" opacity="0.35" />

          {isSleeping || isBlinking ? (
            <>
              <path d="M50 47 Q56 51 62 47" fill="none" stroke="#1d2433" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M76 47 Q82 51 88 47" fill="none" stroke="#1d2433" strokeWidth="2.8" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="56" cy="45" r="6.8" fill="#1d2433" />
              <circle cx="54" cy="42.5" r="2.3" fill="#ffffff" />
              <circle cx="58.5" cy="47.5" r="1.1" fill="#ffffff" />

              <circle cx="82" cy="45" r="6.8" fill="#1d2433" />
              <circle cx="80" cy="42.5" r="2.3" fill="#ffffff" />
              <circle cx="84.5" cy="47.5" r="1.1" fill="#ffffff" />

              {effectivePose === 'thinking' && (
                <>
                  <path d="M50 36 Q56 33 61 36" fill="none" stroke="#1d2433" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M77 35 Q83 37 88 34" fill="none" stroke="#1d2433" strokeWidth="2.2" strokeLinecap="round" />
                </>
              )}
            </>
          )}

          <ellipse cx="69" cy="54" rx="4.5" ry="3.2" fill="#1d2433" />
          <ellipse cx="67.8" cy="53" rx="1.3" ry="0.8" fill="#ffffff" opacity="0.6" />

          {isCheering ? (
            <path d="M62 58 Q69 66 76 58 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2.2" strokeLinejoin="round" />
          ) : isScratchingHead ? (
            <path d="M64 60 Q69 58 74 61" fill="none" stroke="#1d2433" strokeWidth="2.3" strokeLinecap="round" />
          ) : isSleeping ? (
            <circle cx="69" cy="60" r="2.2" fill="#1d2433" />
          ) : (
            <path d="M63 58 Q66 62 69 59 Q72 62 75 58" fill="none" stroke="#1d2433" strokeWidth="2.3" strokeLinecap="round" />
          )}
        </g>

        {isCheering && (
          <g>
            <path d="M18 32 L21 25 L24 32 L31 35 L24 38 L21 45 L18 38 L11 35 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="1.8" />
            <path d="M116 28 L118 22 L120 28 L126 30 L120 32 L118 38 L116 32 L110 30 Z" fill="#8fd3f4" stroke="#1d2433" strokeWidth="1.8" />
          </g>
        )}

        {isScratchingHead && (
          <text x="108" y="34" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="22" fill="#e2552d" stroke="#1d2433" strokeWidth="1">
            ?
          </text>
        )}

        {isSleeping && (
          <g className={!reducedMotion ? 'animate-zzz' : undefined}>
            <text x="100" y="52" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="16" fill="#0f7c8c">z</text>
            <text x="111" y="40" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="20" fill="#0f7c8c">Z</text>
          </g>
        )}
      </svg>
    </div>
  );
};
