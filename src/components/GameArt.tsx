import React from 'react';
import { ExplorerConfig, GameId } from '../types/game';

/** Cute, super-crisp vector Explorer Buddy reflecting character type, outfit color, and hat */
export const ExplorerAvatar: React.FC<{
  config: ExplorerConfig;
  size?: number;
  className?: string;
}> = ({ config, size = 56, className = '' }) => {
  const { characterType, outfitColor, hatType } = config;

  const faceFill =
    characterType === 'bear'
      ? '#d69e6c'
      : characterType === 'bunny'
        ? '#f8fafc'
        : characterType === 'robot'
          ? '#cbd5e1'
          : '#fed7aa';

  const earFill =
    characterType === 'bear'
      ? '#b47846'
      : characterType === 'bunny'
        ? '#f1f5f9'
        : characterType === 'robot'
          ? '#64748b'
          : '#fdba74';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Soft circular backdrop */}
      <circle cx="48" cy="48" r="44" fill={outfitColor} fillOpacity="0.18" />

      {/* Ears by species */}
      {characterType === 'bunny' && (
        <>
          <ellipse cx="34" cy="24" rx="7" ry="18" fill={earFill} stroke="#cbd5e1" strokeWidth="2.5" />
          <ellipse cx="34" cy="25" rx="3.5" ry="12" fill="#fda4af" />
          <ellipse cx="62" cy="24" rx="7" ry="18" fill={earFill} stroke="#cbd5e1" strokeWidth="2.5" />
          <ellipse cx="62" cy="25" rx="3.5" ry="12" fill="#fda4af" />
        </>
      )}
      {characterType === 'bear' && (
        <>
          <circle cx="27" cy="34" r="9" fill={earFill} />
          <circle cx="27" cy="34" r="4.5" fill="#f5d0a9" />
          <circle cx="69" cy="34" r="9" fill={earFill} />
          <circle cx="69" cy="34" r="4.5" fill="#f5d0a9" />
        </>
      )}
      {characterType === 'robot' && (
        <>
          <rect x="17" y="44" width="8" height="14" rx="4" fill={earFill} />
          <rect x="71" y="44" width="8" height="14" rx="4" fill={earFill} />
          <line x1="48" y1="26" x2="48" y2="15" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="48" cy="13" r="4.5" fill="#f59e0b" />
        </>
      )}

      {/* Outfit / Shoulders */}
      <path
        d="M24 85 C24 70, 34 66, 48 66 C62 66, 72 70, 72 85 Z"
        fill={outfitColor}
        stroke="#ffffff"
        strokeWidth="2.5"
      />
      {/* Cute star badge on chest */}
      <circle cx="48" cy="77" r="4.5" fill="#ffffff" fillOpacity="0.9" />

      {/* Head */}
      {characterType === 'robot' ? (
        <rect
          x="24"
          y="28"
          width="48"
          height="40"
          rx="14"
          fill={faceFill}
          stroke="#475569"
          strokeWidth="2.5"
        />
      ) : (
        <circle
          cx="48"
          cy="49"
          r="23"
          fill={faceFill}
          stroke={characterType === 'bunny' ? '#cbd5e1' : '#ffffff'}
          strokeWidth="2"
        />
      )}

      {/* Kid hair tuft */}
      {characterType === 'kid' && (
        <path
          d="M27 42 C30 27, 44 23, 56 26 C64 28, 69 34, 70 42 C63 35, 53 33, 44 35 C37 36, 32 39, 27 42 Z"
          fill="#5c3a21"
        />
      )}

      {/* Eyes */}
      <circle cx="39" cy="49" r="3.4" fill="#1e293b" />
      <circle cx="40.2" cy="47.8" r="1.1" fill="#ffffff" />
      <circle cx="57" cy="49" r="3.4" fill="#1e293b" />
      <circle cx="58.2" cy="47.8" r="1.1" fill="#ffffff" />

      {/* Rosy Cheeks */}
      <ellipse cx="32.5" cy="54.5" rx="4" ry="2.4" fill="#fb7185" fillOpacity="0.45" />
      <ellipse cx="63.5" cy="54.5" rx="4" ry="2.4" fill="#fb7185" fillOpacity="0.45" />

      {/* Smile */}
      <path
        d="M42 56.5 Q48 62.5 54 56.5"
        stroke="#1e293b"
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />

      {/* Hat */}
      {hatType === 'propeller' && (
        <g>
          <path d="M30 31 C33 19, 63 19, 66 31 Z" fill={outfitColor} stroke="#ffffff" strokeWidth="2" />
          <rect x="46" y="15" width="4" height="7" rx="2" fill="#f59e0b" />
          <ellipse cx="48" cy="15" rx="13" ry="3" fill="#ef4444" />
          <circle cx="48" cy="15" r="2.6" fill="#fef08a" />
        </g>
      )}
      {hatType === 'crown' && (
        <path
          d="M32 30 L34 15 L42 22 L48 12 L54 22 L62 15 L64 30 Z"
          fill="#fbbf24"
          stroke="#d97706"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {hatType === 'safari' && (
        <g>
          <ellipse cx="48" cy="30" rx="26" ry="5" fill="#d97706" />
          <path d="M33 29 C35 17, 61 17, 63 29 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
          <rect x="34" y="25" width="28" height="3.5" rx="1.5" fill="#10b981" />
        </g>
      )}
      {hatType === 'party' && (
        <g>
          <path d="M36 30 L48 9 L60 30 Z" fill="#ec4899" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="48" cy="9" r="4" fill="#facc15" />
          <circle cx="46" cy="21" r="2.2" fill="#fef08a" />
          <circle cx="52" cy="25" r="2.2" fill="#38bdf8" />
        </g>
      )}
    </svg>
  );
};

export type ShapeKind =
  | 'cube'
  | 'sphere'
  | 'pyramid'
  | 'cylinder'
  | 'star'
  | 'heart'
  | 'triangle'
  | 'circle';

/** Friendly tactile SVG Shapes with smiling faces (or clean shadow silhouette when `silhouette=true`) */
export const ShapeGraphic: React.FC<{
  kind: ShapeKind;
  color: string;
  size?: number;
  silhouette?: boolean;
  className?: string;
}> = ({ kind, color, size = 84, silhouette = false, className = '' }) => {
  const fill = silhouette ? '#cbd5e1' : color;
  const stroke = silhouette ? '#94a3b8' : 'rgba(15,23,42,0.14)';
  const dash = silhouette ? '5 4' : undefined;

  const renderFace = (cy = 52) =>
    silhouette ? null : (
      <g aria-hidden="true">
        <circle cx="40" cy={cy - 4} r="3.5" fill="#1e293b" />
        <circle cx="41.2" cy={cy - 5.2} r="1.2" fill="#ffffff" />
        <circle cx="60" cy={cy - 4} r="3.5" fill="#1e293b" />
        <circle cx="61.2" cy={cy - 5.2} r="1.2" fill="#ffffff" />
        <ellipse cx="33" cy={cy + 2} rx="4" ry="2.2" fill="#ffffff" fillOpacity="0.4" />
        <ellipse cx="67" cy={cy + 2} rx="4" ry="2.2" fill="#ffffff" fillOpacity="0.4" />
        <path
          d={`M43 ${cy + 3} Q50 ${cy + 10} 57 ${cy + 3}`}
          stroke="#1e293b"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    );

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {kind === 'cube' && (
        <g>
          {/* 3D Isometric Toy Cube */}
          <path
            d="M22 34 L50 18 L78 34 L78 68 L50 84 L22 68 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="3"
            strokeDasharray={dash}
            strokeLinejoin="round"
          />
          {!silhouette && (
            <>
              <path d="M22 34 L50 18 L78 34 L50 50 Z" fill="#ffffff" fillOpacity="0.28" />
              <path d="M50 50 L78 34 L78 68 L50 84 Z" fill="#0f172a" fillOpacity="0.14" />
            </>
          )}
          {renderFace(57)}
        </g>
      )}

      {kind === 'sphere' && (
        <g>
          <circle
            cx="50"
            cy="50"
            r="34"
            fill={fill}
            stroke={stroke}
            strokeWidth="3"
            strokeDasharray={dash}
          />
          {!silhouette && (
            <ellipse
              cx="38"
              cy="33"
              rx="11"
              ry="7"
              transform="rotate(-25 38 33)"
              fill="#ffffff"
              fillOpacity="0.38"
            />
          )}
          {renderFace(54)}
        </g>
      )}

      {kind === 'circle' && (
        <g>
          <circle
            cx="50"
            cy="50"
            r="34"
            fill={fill}
            stroke={stroke}
            strokeWidth="3"
            strokeDasharray={dash}
          />
          {!silhouette && (
            <circle cx="50" cy="50" r="27" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="3" />
          )}
          {renderFace(52)}
        </g>
      )}

      {kind === 'pyramid' && (
        <g>
          <path
            d="M50 16 L84 74 L50 84 L16 74 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="3"
            strokeDasharray={dash}
            strokeLinejoin="round"
          />
          {!silhouette && (
            <path d="M50 16 L84 74 L50 84 Z" fill="#0f172a" fillOpacity="0.14" />
          )}
          {renderFace(60)}
        </g>
      )}

      {kind === 'triangle' && (
        <g>
          <path
            d="M50 16 L84 78 Q86 82 81 82 L19 82 Q14 82 16 78 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="3"
            strokeDasharray={dash}
            strokeLinejoin="round"
          />
          {renderFace(62)}
        </g>
      )}

      {kind === 'cylinder' && (
        <g>
          <path
            d="M24 30 C24 22, 76 22, 76 30 L76 72 C76 80, 24 80, 24 72 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="3"
            strokeDasharray={dash}
          />
          {!silhouette && (
            <ellipse cx="50" cy="30" rx="26" ry="9" fill="#ffffff" fillOpacity="0.34" />
          )}
          {renderFace(56)}
        </g>
      )}

      {kind === 'star' && (
        <g>
          <path
            d="M50 12 L60.5 34.5 L85 37.8 L67 55 L71.5 79.5 L50 67.5 L28.5 79.5 L33 55 L15 37.8 L39.5 34.5 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="3"
            strokeDasharray={dash}
            strokeLinejoin="round"
          />
          {renderFace(52)}
        </g>
      )}

      {kind === 'heart' && (
        <g>
          <path
            d="M50 83 C26 67, 14 52, 14 36 C14 23, 24 15, 35 15 C42 15, 47 19, 50 25 C53 19, 58 15, 65 15 C76 15, 86 23, 86 36 C86 52, 74 67, 50 83 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="3"
            strokeDasharray={dash}
            strokeLinejoin="round"
          />
          {!silhouette && (
            <ellipse
              cx="31"
              cy="30"
              rx="6"
              ry="3.5"
              transform="rotate(-30 31 30)"
              fill="#ffffff"
              fillOpacity="0.4"
            />
          )}
          {renderFace(48)}
        </g>
      )}
    </svg>
  );
};

/** Clean, toy-block illustrated badge for each of the 6 games on the Home Hub */
export const GameHubIllustration: React.FC<{ gameId: GameId }> = ({ gameId }) => {
  switch (gameId) {
    case 'memory':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-18 sm:w-28 sm:h-20" aria-hidden="true">
          <rect x="14" y="16" width="42" height="56" rx="11" fill="#fde68a" stroke="#f59e0b" strokeWidth="3" transform="rotate(-7 35 44)" />
          <text x="33" y="53" textAnchor="middle" fontSize="24" transform="rotate(-7 35 44)">🦊</text>
          <rect x="58" y="16" width="42" height="56" rx="11" fill="#ffffff" stroke="#0ea5e9" strokeWidth="3" transform="rotate(7 79 44)" />
          <text x="79" y="53" textAnchor="middle" fontSize="24" transform="rotate(7 79 44)">🦊</text>
        </svg>
      );
    case 'attention':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-18 sm:w-28 sm:h-20" aria-hidden="true">
          <circle cx="34" cy="46" r="16" fill="#bae6fd" />
          <circle cx="66" cy="46" r="16" fill="#bae6fd" />
          <circle cx="94" cy="46" r="18" fill="#fef08a" stroke="#f59e0b" strokeWidth="3.5" />
          <text x="34" y="53" textAnchor="middle" fontSize="18">🐤</text>
          <text x="66" y="53" textAnchor="middle" fontSize="18">🐤</text>
          <text x="94" y="54" textAnchor="middle" fontSize="22">🦋</text>
        </svg>
      );
    case 'shapes':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-18 sm:w-28 sm:h-20" aria-hidden="true">
          <rect x="14" y="34" width="34" height="34" rx="8" fill="#f87171" />
          <circle cx="62" cy="48" r="19" fill="#38bdf8" />
          <path d="M92 22 L110 66 L74 66 Z" fill="#facc15" strokeLinejoin="round" />
        </svg>
      );
    case 'maze':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-18 sm:w-28 sm:h-20" aria-hidden="true">
          <rect x="14" y="12" width="92" height="66" rx="14" fill="#dcfce7" stroke="#22c55e" strokeWidth="3" />
          <path
            d="M32 62 L32 32 L64 32 L64 56 L88 56 L88 28"
            stroke="#fbbf24"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1 11"
            fill="none"
          />
          <circle cx="32" cy="62" r="9" fill="#38bdf8" />
          <text x="88" y="34" textAnchor="middle" fontSize="20">🏆</text>
        </svg>
      );
    case 'letters':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-18 sm:w-28 sm:h-20" aria-hidden="true">
          <rect x="12" y="18" width="44" height="54" rx="12" fill="#f3e8ff" stroke="#a855f7" strokeWidth="3" />
          <text x="34" y="55" textAnchor="middle" fontSize="30" fontWeight="900" fill="#7e22ce" fontFamily="Fredoka, sans-serif">A</text>
          <rect x="64" y="18" width="44" height="54" rx="12" fill="#fef3c7" stroke="#f59e0b" strokeWidth="3" />
          <text x="86" y="55" textAnchor="middle" fontSize="28">🐝</text>
        </svg>
      );
    case 'counting':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-18 sm:w-28 sm:h-20" aria-hidden="true">
          <circle cx="28" cy="48" r="18" fill="#fef08a" stroke="#eab308" strokeWidth="3" />
          <text x="28" y="56" textAnchor="middle" fontSize="22" fontWeight="900" fill="#a16207" fontFamily="Fredoka, sans-serif">1</text>
          <circle cx="62" cy="40" r="18" fill="#fed7aa" stroke="#f97316" strokeWidth="3" />
          <text x="62" y="48" textAnchor="middle" fontSize="22" fontWeight="900" fill="#c2410c" fontFamily="Fredoka, sans-serif">2</text>
          <circle cx="94" cy="52" r="18" fill="#bbf7d0" stroke="#22c55e" strokeWidth="3" />
          <text x="94" y="60" textAnchor="middle" fontSize="22" fontWeight="900" fill="#15803d" fontFamily="Fredoka, sans-serif">3</text>
        </svg>
      );
  }
};
