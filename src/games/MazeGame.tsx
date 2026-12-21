import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Sparkles,
} from 'lucide-react';
import { GameModuleProps } from '../types/game';
import { pickRandom, TRANSLATIONS } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';
import { ExplorerAvatar } from '../components/GameArt';

interface CellPos {
  r: number;
  c: number;
}

interface MazeLayout {
  id: string;
  tier: 'simple' | 'medium' | 'adventure';
  grid: number[][]; // 0 = open corridor, 1 = wall
  start: CellPos;
  goal: CellPos;
  goalIcon: string;
  stars: CellPos[];
}

// Handcrafted, spacious, guaranteed-solvable mazes (zero dead-end traps for kids 4-8!)
const MAZE_LEVELS: MazeLayout[] = [
  // Level 1: Simple (5x5, wide clear turns)
  {
    id: 'simple-1',
    tier: 'simple',
    grid: [
      [0, 0, 0, 1, 0],
      [1, 1, 0, 1, 0],
      [0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 0, 0],
    ],
    start: { r: 0, c: 0 },
    goal: { r: 4, c: 4 },
    goalIcon: '🏆',
    stars: [
      { r: 0, c: 2 },
      { r: 2, c: 2 },
      { r: 4, c: 2 },
    ],
  },
  // Level 2: Simple variant
  {
    id: 'simple-2',
    tier: 'simple',
    grid: [
      [0, 1, 0, 0, 0],
      [0, 1, 0, 1, 0],
      [0, 0, 0, 1, 0],
      [1, 1, 0, 1, 0],
      [0, 0, 0, 0, 0],
    ],
    start: { r: 0, c: 0 },
    goal: { r: 0, c: 4 },
    goalIcon: '🐻',
    stars: [
      { r: 2, c: 1 },
      { r: 4, c: 2 },
      { r: 2, c: 4 },
    ],
  },
  // Level 3: Medium (5x7)
  {
    id: 'medium-1',
    tier: 'medium',
    grid: [
      [0, 0, 0, 1, 0, 0, 0],
      [1, 1, 0, 1, 0, 1, 0],
      [0, 0, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 0, 1, 0],
      [0, 0, 0, 1, 0, 0, 0],
    ],
    start: { r: 0, c: 0 },
    goal: { r: 4, c: 6 },
    goalIcon: '🎁',
    stars: [
      { r: 2, c: 2 },
      { r: 0, c: 4 },
      { r: 4, c: 5 },
    ],
  },
  // Level 4: Adventure (7x7)
  {
    id: 'adventure-1',
    tier: 'adventure',
    grid: [
      [0, 0, 0, 1, 0, 0, 0],
      [1, 1, 0, 1, 0, 1, 0],
      [0, 0, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 0],
      [1, 1, 0, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 0],
    ],
    start: { r: 0, c: 0 },
    goal: { r: 6, c: 6 },
    goalIcon: '👑',
    stars: [
      { r: 2, c: 2 },
      { r: 4, c: 0 },
      { r: 4, c: 4 },
      { r: 6, c: 2 },
    ],
  },
];

function posKey(p: CellPos): string {
  return `${p.r},${p.c}`;
}

/** Breadth-First Search to compute the exact shortest path for the glowing breadcrumb hint trail */
function computeShortestPath(grid: number[][], from: CellPos, to: CellPos): CellPos[] {
  const rows = grid.length;
  const cols = grid[0].length;
  const queue: CellPos[] = [from];
  const visited = new Set<string>([posKey(from)]);
  const parent = new Map<string, CellPos>();

  const dirs = [
    { r: -1, c: 0 },
    { r: 1, c: 0 },
    { r: 0, c: -1 },
    { r: 0, c: 1 },
  ];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr.r === to.r && curr.c === to.c) {
      const path: CellPos[] = [];
      let cur: CellPos | undefined = curr;
      while (cur) {
        path.unshift(cur);
        cur = parent.get(posKey(cur));
      }
      return path;
    }

    for (const d of dirs) {
      const nr = curr.r + d.r;
      const nc = curr.c + d.c;
      const k = `${nr},${nc}`;
      if (
        nr >= 0 &&
        nr < rows &&
        nc >= 0 &&
        nc < cols &&
        grid[nr][nc] === 0 &&
        !visited.has(k)
      ) {
        visited.add(k);
        parent.set(k, curr);
        queue.push({ r: nr, c: nc });
      }
    }
  }
  return [];
}

export const MazeGame: React.FC<GameModuleProps> = ({
  lang,
  sensory,
  inputMode,
  explorer,
  level,
  hintTrigger,
  repeatTrigger,
  skipTrigger,
  onUpdatePrompt,
  onUpdateProgress,
  onRoundSuccess,
  onSessionComplete,
}) => {
  const t = TRANSLATIONS[lang];
  const isAdhd = sensory.profile === 'adhd';

  const [mazeIdx, setMazeIdx] = useState<number>(() => Math.max(0, (level - 1) % MAZE_LEVELS.length));
  const maze = MAZE_LEVELS[mazeIdx % MAZE_LEVELS.length];

  const [pos, setPos] = useState<CellPos>(maze.start);
  const [collectedStars, setCollectedStars] = useState<string[]>([]);
  const [hintTrail, setHintTrail] = useState<CellPos[]>([]);
  const [goalReached, setGoalReached] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const isDraggingRef = useRef(false);
  const boardRef = useRef<SVGSVGElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const resetMaze = useCallback(
    (idx: number, speak = true) => {
      clearTimer();
      const layout = MAZE_LEVELS[idx % MAZE_LEVELS.length];
      setPos(layout.start);
      setCollectedStars([]);
      setHintTrail([]);
      setGoalReached(false);
      setBanner(null);

      const subLabel =
        layout.tier === 'simple'
          ? t.maze.levelSimple
          : layout.tier === 'medium'
            ? t.maze.levelMedium
            : t.maze.levelAdventure;
      onUpdatePrompt(t.maze.prompt, subLabel);
      onUpdateProgress(0, layout.stars.length + 1);
      if (speak) {
        soundEngine.speak(t.maze.prompt, lang);
      }
    },
    [clearTimer, lang, onUpdateProgress, onUpdatePrompt, t.maze]
  );

  useEffect(() => {
    resetMaze(mazeIdx, true);
    return () => clearTimer();
  }, [mazeIdx, lang, resetMaze, clearTimer]);

  useEffect(() => {
    if (repeatTrigger === 0) return;
    soundEngine.speak(t.maze.prompt, lang, true);
  }, [repeatTrigger, lang, t.maze.prompt]);

  useEffect(() => {
    if (skipTrigger === 0) return;
    setMazeIdx((prev) => (prev + 1) % MAZE_LEVELS.length);
  }, [skipTrigger]);

  // Glowing breadcrumb trail for next stretch of path
  useEffect(() => {
    if (hintTrigger === 0) return;
    const path = computeShortestPath(maze.grid, pos, maze.goal);
    // Light up the next 5 steps ahead of the player
    setHintTrail(path.slice(1, 7));
    soundEngine.speak(t.hintSpoken, lang);
  }, [hintTrigger, maze.grid, maze.goal, pos, lang, t.hintSpoken]);

  const tryMoveTo = useCallback(
    (nr: number, nc: number) => {
      if (goalReached) return;
      const rows = maze.grid.length;
      const cols = maze.grid[0].length;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) return;
      if (maze.grid[nr][nc] === 1) {
        soundEngine.playGentleNudge();
        return;
      }

      const nextPos = { r: nr, c: nc };
      setPos(nextPos);
      soundEngine.playStep();

      // Trim passed hint dots
      setHintTrail((prev) => prev.filter((p) => !(p.r === nr && p.c === nc)));

      // Check collectible stars
      const k = posKey(nextPos);
      const isStarCell = maze.stars.some((s) => posKey(s) === k);
      let nextCollected = collectedStars;
      if (isStarCell && !collectedStars.includes(k)) {
        nextCollected = [...collectedStars, k];
        setCollectedStars(nextCollected);
        soundEngine.playChime(nextCollected.length);
        onRoundSuccess(1);
        onUpdateProgress(nextCollected.length, maze.stars.length + 1);
      }

      // Check goal!
      if (nr === maze.goal.r && nc === maze.goal.c) {
        setGoalReached(true);
        const praise = pickRandom(t.praisePhrases);
        setBanner(t.maze.goalReached);
        soundEngine.playSuccess();
        soundEngine.speak(`${praise} ${t.maze.goalReached}`, lang);
        onRoundSuccess(2);
        onUpdateProgress(maze.stars.length + 1, maze.stars.length + 1);

        const nextIdx = (mazeIdx + 1) % MAZE_LEVELS.length;
        onSessionComplete(level + 1);
        clearTimer();
        timerRef.current = window.setTimeout(() => {
          setMazeIdx(nextIdx);
        }, 2100);
      }
    },
    [
      clearTimer,
      collectedStars,
      goalReached,
      lang,
      level,
      maze.goal.c,
      maze.goal.r,
      maze.grid,
      maze.stars,
      mazeIdx,
      onRoundSuccess,
      onSessionComplete,
      onUpdateProgress,
      t.maze.goalReached,
      t.praisePhrases,
    ]
  );

  const stepByDelta = useCallback(
    (dr: number, dc: number) => {
      tryMoveTo(pos.r + dr, pos.c + dc);
    },
    [pos, tryMoveTo]
  );

  // Direct Arrow Key / Android TV D-Pad movement!
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        stepByDelta(-1, 0);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        stepByDelta(1, 0);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepByDelta(0, -1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepByDelta(0, 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepByDelta]);

  // Pointer drag / tap helper inside the SVG board
  const handleBoardPointer = (clientX: number, clientY: number, allowMultiStepTap: boolean) => {
    const svg = boardRef.current;
    if (!svg || goalReached) return;
    const rect = svg.getBoundingClientRect();
    const rows = maze.grid.length;
    const cols = maze.grid[0].length;

    const col = Math.floor(((clientX - rect.left) / rect.width) * cols);
    const row = Math.floor(((clientY - rect.top) / rect.height) * rows);
    if (row < 0 || row >= rows || col < 0 || col >= cols) return;
    if (row === pos.r && col === pos.c) return;

    const dr = row - pos.r;
    const dc = col - pos.c;

    // Immediate neighbor cell -> move 1 step
    if (Math.abs(dr) + Math.abs(dc) === 1) {
      tryMoveTo(row, col);
      return;
    }

    // Tapping further down a clear straight corridor -> step smoothly 1 cell toward tap
    if (allowMultiStepTap) {
      if (dr === 0 && dc !== 0) {
        tryMoveTo(pos.r, pos.c + Math.sign(dc));
      } else if (dc === 0 && dr !== 0) {
        tryMoveTo(pos.r + Math.sign(dr), pos.c);
      }
    }
  };

  const rows = maze.grid.length;
  const cols = maze.grid[0].length;
  const cellSize = 68;
  const boardW = cols * cellSize;
  const boardH = rows * cellSize;

  const hintSet = useMemo(() => new Set(hintTrail.map(posKey)), [hintTrail]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-3 px-2 py-1">
      {/* Gentle status pill */}
      <div className="min-h-[30px] flex items-center justify-center">
        {banner ? (
          <div className="anim-pop inline-flex items-center gap-2 px-4 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-950 font-extrabold text-sm">
            <Sparkles className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            <span>{banner}</span>
          </div>
        ) : inputMode === 'tv' ? (
          <span className="px-3.5 py-1 rounded-full bg-slate-800 text-amber-300 text-xs sm:text-sm font-extrabold">
            {t.tvMazeHint}
          </span>
        ) : (
          <span className="text-xs sm:text-sm font-bold text-slate-500 text-center">
            {t.maze.touchTip}
          </span>
        )}
      </div>

      {/* Main Layout: Maze Board + Dedicated Outside Directional Controls (ONLY on non-TV devices!) */}
      <div className="w-full max-w-4xl flex flex-col md:flex-row items-center justify-center gap-4">
        {/* Clean Spacious SVG Maze Board */}
        <div className="bg-white rounded-[2rem] border-3 border-emerald-200 p-3 shadow-md w-full max-w-[440px] flex items-center justify-center">
          <svg
            ref={boardRef}
            viewBox={`0 0 ${boardW} ${boardH}`}
            className="w-full h-auto max-h-[48dvh] touch-none rounded-2xl"
            onPointerDown={(e) => {
              isDraggingRef.current = true;
              (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
              handleBoardPointer(e.clientX, e.clientY, true);
            }}
            onPointerMove={(e) => {
              if (!isDraggingRef.current) return;
              handleBoardPointer(e.clientX, e.clientY, false);
            }}
            onPointerUp={() => {
              isDraggingRef.current = false;
            }}
            onPointerCancel={() => {
              isDraggingRef.current = false;
            }}
          >
            {/* Background floor */}
            <rect x="0" y="0" width={boardW} height={boardH} rx="18" fill={isAdhd ? '#f4f7f3' : '#f0fdf4'} />

            {/* Cells & Rounded Friendly Hedge Walls */}
            {maze.grid.map((rowArr, r) =>
              rowArr.map((cell, c) => {
                const x = c * cellSize;
                const y = r * cellSize;
                const k = `${r},${c}`;
                const isHint = hintSet.has(k);
                const hasUncollectedStar =
                  maze.stars.some((s) => s.r === r && s.c === c) && !collectedStars.includes(k);
                const isGoal = maze.goal.r === r && maze.goal.c === c;

                if (cell === 1) {
                  return (
                    <g key={k}>
                      <rect
                        x={x + 4}
                        y={y + 4}
                        width={cellSize - 8}
                        height={cellSize - 8}
                        rx="14"
                        fill={isAdhd ? '#7fa88b' : '#4ade80'}
                        stroke={isAdhd ? '#678f73' : '#22c55e'}
                        strokeWidth="3"
                      />
                      <circle cx={x + 20} cy={y + 20} r="4" fill="#ffffff" fillOpacity="0.28" />
                    </g>
                  );
                }

                return (
                  <g key={k}>
                    {/* Subtle corridor stepping tile */}
                    <rect
                      x={x + 4}
                      y={y + 4}
                      width={cellSize - 8}
                      height={cellSize - 8}
                      rx="12"
                      fill="#ffffff"
                      stroke="#e2e8f0"
                      strokeWidth="1.5"
                    />
                    {/* Glowing breadcrumb hint dot */}
                    {isHint && (
                      <circle
                        cx={x + cellSize / 2}
                        cy={y + cellSize / 2}
                        r="11"
                        fill="#fbbf24"
                        fillOpacity="0.88"
                        stroke="#f59e0b"
                        strokeWidth="3"
                      />
                    )}
                    {/* Collectible star */}
                    {hasUncollectedStar && (
                      <text
                        x={x + cellSize / 2}
                        y={y + cellSize / 2 + 10}
                        textAnchor="middle"
                        fontSize="28"
                      >
                        ⭐
                      </text>
                    )}
                    {/* Goal Treasure / Friend */}
                    {isGoal && (
                      <g>
                        <circle
                          cx={x + cellSize / 2}
                          cy={y + cellSize / 2}
                          r="24"
                          fill="#fef3c7"
                          stroke="#f59e0b"
                          strokeWidth="3"
                        />
                        <text
                          x={x + cellSize / 2}
                          y={y + cellSize / 2 + 11}
                          textAnchor="middle"
                          fontSize="30"
                        >
                          {maze.goalIcon}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })
            )}

            {/* Player Explorer Buddy inside the Maze */}
            <g
              transform={`translate(${pos.c * cellSize + 6}, ${pos.r * cellSize + 6})`}
              style={{ transition: 'transform 160ms ease-out' }}
            >
              <foreignObject width={cellSize - 12} height={cellSize - 12}>
                <div className="w-full h-full flex items-center justify-center">
                  <ExplorerAvatar config={explorer} size={cellSize - 14} />
                </div>
              </foreignObject>
            </g>
          </svg>
        </div>

        {/* Clean Directional Pad OUTSIDE the Maze Board — STRICTLY HIDDEN ON ANDROID TV! */}
        {inputMode !== 'tv' && (
          <div
            data-tv-ignore="true"
            className="bg-white/95 rounded-3xl border-2 border-slate-200 p-3 shadow-sm shrink-0"
            aria-label="Directional controls"
          >
            <div className="grid grid-cols-3 gap-2 w-[176px]">
              <div />
              <button
                type="button"
                onClick={() => stepByDelta(-1, 0)}
                aria-label="Up"
                className="min-h-[52px] min-w-[52px] rounded-2xl bg-sky-100 hover:bg-sky-200 active:scale-95 border-b-3 border-sky-300 text-sky-900 flex items-center justify-center"
              >
                <ArrowUp className="w-6 h-6 stroke-[2.8]" aria-hidden="true" />
              </button>
              <div />

              <button
                type="button"
                onClick={() => stepByDelta(0, -1)}
                aria-label="Left"
                className="min-h-[52px] min-w-[52px] rounded-2xl bg-sky-100 hover:bg-sky-200 active:scale-95 border-b-3 border-sky-300 text-sky-900 flex items-center justify-center"
              >
                <ArrowLeft className="w-6 h-6 stroke-[2.8]" aria-hidden="true" />
              </button>

              <div className="flex items-center justify-center text-lg" aria-hidden="true">
                🧭
              </div>

              <button
                type="button"
                onClick={() => stepByDelta(0, 1)}
                aria-label="Right"
                className="min-h-[52px] min-w-[52px] rounded-2xl bg-sky-100 hover:bg-sky-200 active:scale-95 border-b-3 border-sky-300 text-sky-900 flex items-center justify-center"
              >
                <ArrowRight className="w-6 h-6 stroke-[2.8]" aria-hidden="true" />
              </button>

              <div />
              <button
                type="button"
                onClick={() => stepByDelta(1, 0)}
                aria-label="Down"
                className="min-h-[52px] min-w-[52px] rounded-2xl bg-sky-100 hover:bg-sky-200 active:scale-95 border-b-3 border-sky-300 text-sky-900 flex items-center justify-center"
              >
                <ArrowDown className="w-6 h-6 stroke-[2.8]" aria-hidden="true" />
              </button>
              <div />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
