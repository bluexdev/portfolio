"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTrack } from "../layout/HorizontalTrack";
import type { Dict } from "../../lib/i18n";

const COLS = 22;
const ROWS = 16;
const START_SPEED = 130;
const MIN_SPEED = 72;
const TOKENS = ["TS", "PY", "JS", "DB", "AI", "{}", "SQL", "npm"];
const BEST_KEY = "cxd_snake_best";

interface Cell {
  x: number;
  y: number;
}

interface GameState {
  snake: Cell[];
  dir: Cell;
  nd: Cell;
  food: (Cell & { t: string }) | null;
  speed: number;
}

type Status = "idle" | "playing" | "over";

const DPAD_BTN =
  "cursor-pointer border border-blue/30 bg-panel-2 font-mono text-lg text-sky active:bg-electric active:text-white";

/**
 * SNAKE//DEV — tablero 22×16, comida = tokens de stack (+10 pts,
 * acelera cada 50). Flechas/WASD/D-pad; SPACE inicia, ESC sale.
 * BEST persistido en localStorage.
 */
export default function SnakeGame({ index, dict }: { index: number; dict: Dict["arcade"] }) {
  const { activeIdx, xblue, setNavigationLocked, reduced, playBlip } = useTrack();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const helpTriggerRef = useRef<HTMLButtonElement>(null);
  const helpDialogRef = useRef<HTMLDialogElement>(null);

  const [status, setStatus] = useState<Status>("idle");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [helpOpen, setHelpOpen] = useState(false);

  const game = useRef<GameState | null>(null);
  const grid = useRef({ cols: COLS, rows: ROWS, cell: 20 });
  const timer = useRef<number | undefined>(undefined);
  const scoreRef = useRef(0);
  const statusRef = useRef<Status>("idle");
  const xblueRef = useRef(false);
  const activeRef = useRef(activeIdx);
  const helpOpenRef = useRef(false);
  statusRef.current = status;
  xblueRef.current = xblue;
  activeRef.current = activeIdx;
  helpOpenRef.current = helpOpen;

  const draw = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const { cell, cols, rows } = grid.current;
    const W = c.width;
    const H = c.height;
    ctx.fillStyle = "#05050c";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(0,128,255,0.07)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= cols; x++) {
      ctx.beginPath();
      ctx.moveTo(x * cell + 0.5, 0);
      ctx.lineTo(x * cell + 0.5, H);
      ctx.stroke();
    }
    for (let y = 0; y <= rows; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * cell + 0.5);
      ctx.lineTo(W, y * cell + 0.5);
      ctx.stroke();
    }
    const g = game.current;
    if (!g) return;
    if (g.food) {
      ctx.save();
      ctx.shadowColor = "#00FFFF";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#00FFFF";
      ctx.fillRect(g.food.x * cell + cell * 0.16, g.food.y * cell + cell * 0.16, cell * 0.68, cell * 0.68);
      ctx.restore();
      ctx.fillStyle = "#05050c";
      // ctx.font no acepta var(): se lee la familia real de next/font desde el body
      const fam =
        getComputedStyle(document.body).getPropertyValue("--font-jb").trim() ||
        '"JetBrains Mono", monospace';
      ctx.font = `700 ${Math.floor(cell * 0.34)}px ${fam}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(g.food.t, g.food.x * cell + cell / 2, g.food.y * cell + cell / 2 + 1);
    }
    g.snake.forEach((s, i) => {
      const head = i === 0;
      ctx.save();
      if (head) {
        ctx.shadowColor = "#00BFFF";
        ctx.shadowBlur = 12;
      }
      const t = i / g.snake.length;
      ctx.fillStyle = xblueRef.current
        ? `hsl(${(performance.now() / 12 + i * 24) % 360 | 0},100%,60%)`
        : head
          ? "#7CF6FF"
          : `hsl(${200 - t * 40},100%,${58 - t * 16}%)`;
      ctx.fillRect(s.x * cell + 1, s.y * cell + 1, cell - 2, cell - 2);
      ctx.restore();
    });
  }, []);

  const spawnFood = useCallback(() => {
    const g = game.current;
    if (!g) return;
    const { cols, rows } = grid.current;
    let p: Cell;
    do {
      p = { x: (Math.random() * cols) | 0, y: (Math.random() * rows) | 0 };
    } while (g.snake.some((s) => s.x === p.x && s.y === p.y));
    g.food = { ...p, t: TOKENS[(Math.random() * TOKENS.length) | 0] };
  }, []);

  const endGame = useCallback(() => {
    clearInterval(timer.current);
    timer.current = undefined;
    setNavigationLocked(false);
    // juice: shake del tablero + flash rojo (240ms aprox)
    if (!reduced) {
      const c = canvasRef.current;
      const ctx = c?.getContext("2d");
      if (c && ctx) {
        ctx.fillStyle = "rgba(255,77,109,0.28)";
        ctx.fillRect(0, 0, c.width, c.height);
      }
      const box = frameRef.current;
      if (box) {
        let n = 0;
        const sh = window.setInterval(() => {
          n++;
          box.style.transform =
            n >= 6 ? "" : `translate(${(Math.random() - 0.5) * 9}px,${(Math.random() - 0.5) * 9}px)`;
          if (n >= 6) clearInterval(sh);
        }, 40);
      }
    }
    setBest((prev) => {
      const b = Math.max(prev, scoreRef.current);
      try {
        localStorage.setItem(BEST_KEY, String(b));
      } catch {
        /* sin persistencia */
      }
      return b;
    });
    playBlip("fail");
    setStatus("over");
  }, [playBlip, reduced, setNavigationLocked]);

  const step = useCallback(() => {
    const g = game.current;
    if (!g) return;
    const { cols, rows } = grid.current;
    g.dir = g.nd;
    const head = { x: g.snake[0].x + g.dir.x, y: g.snake[0].y + g.dir.y };
    if (
      head.x < 0 ||
      head.y < 0 ||
      head.x >= cols ||
      head.y >= rows ||
      g.snake.some((s) => s.x === head.x && s.y === head.y)
    ) {
      endGame();
      return;
    }
    g.snake.unshift(head);
    if (g.food && head.x === g.food.x && head.y === g.food.y) {
      scoreRef.current += 10;
      setScore(scoreRef.current);
      playBlip("ok");
      spawnFood();
      // acelera cada 50 pts
      if (g.speed > MIN_SPEED && scoreRef.current % 50 === 0) {
        g.speed -= 8;
        clearInterval(timer.current);
        timer.current = window.setInterval(step, g.speed);
      }
    } else {
      g.snake.pop();
    }
    draw();
  }, [draw, endGame, playBlip, spawnFood]);

  const setDir = useCallback((x: number, y: number) => {
    const g = game.current;
    if (!g) return;
    if (g.dir.x === -x && g.dir.y === -y) return; // no reversa
    g.nd = { x, y };
  }, []);

  const start = useCallback(() => {
    game.current = {
      snake: [
        { x: 6, y: 8 },
        { x: 5, y: 8 },
        { x: 4, y: 8 },
      ],
      dir: { x: 1, y: 0 },
      nd: { x: 1, y: 0 },
      food: null,
      speed: START_SPEED,
    };
    spawnFood();
    scoreRef.current = 0;
    setScore(0);
    setStatus("playing");
    playBlip("ok");
    setNavigationLocked(true);
    clearInterval(timer.current);
    timer.current = window.setInterval(step, START_SPEED);
    draw();
  }, [draw, playBlip, setNavigationLocked, spawnFood, step]);

  // best desde localStorage
  useEffect(() => {
    try {
      const b = parseInt(localStorage.getItem(BEST_KEY) ?? "0", 10);
      if (b) setBest(b);
    } catch {
      /* sin localStorage */
    }
  }, []);

  // Dimensionar desde la caja de contenido observada. El canvas nunca participa
  // en el cálculo, evitando el ciclo de min-content tras desktop → móvil.
  useEffect(() => {
    const box = boardRef.current;
    if (!box) return;

    const size = (boxWidth: number, boxHeight: number) => {
      const c = canvasRef.current;
      if (!c) return;
      const canvasWidth = Math.max(1, boxWidth - 30);
      const canvasHeight = Math.max(1, boxHeight - 150);
      const cell = Math.max(11, Math.floor(Math.min(canvasWidth / COLS, canvasHeight / ROWS)));
      grid.current = { cols: COLS, rows: ROWS, cell };
      c.width = COLS * cell;
      c.height = ROWS * cell;
      c.style.width = `${COLS * cell}px`;
      c.style.height = `${ROWS * cell}px`;
      draw();
    };

    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const contentBox = Array.isArray(entry.contentBoxSize)
        ? entry.contentBoxSize[0]
        : entry.contentBoxSize;
      size(
        contentBox?.inlineSize ?? entry.contentRect.width,
        contentBox?.blockSize ?? entry.contentRect.height
      );
    });
    observer.observe(box);
    return () => {
      observer.disconnect();
    };
  }, [draw]);

  // El modal de ayuda comparte el bloqueo del track y restaura el foco exacto.
  useEffect(() => {
    if (!helpOpen) return;
    const trigger = helpTriggerRef.current;
    const dialog = helpDialogRef.current;
    if (!dialog) return;
    if (!dialog.open && typeof dialog.showModal === "function") dialog.showModal();
    setNavigationLocked(true);
    dialog.querySelector<HTMLElement>("button:not([disabled]), a[href]")?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setHelpOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (dialog.open && typeof dialog.close === "function") dialog.close();
      setNavigationLocked(statusRef.current === "playing");
      trigger?.focus();
    };
  }, [helpOpen, setNavigationLocked]);

  // teclado
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (activeRef.current !== index) return;
      if (helpOpenRef.current) return;
      const k = e.key;
      if (statusRef.current === "playing") {
        if (k === "ArrowUp" || k === "w" || k === "W") {
          setDir(0, -1);
          e.preventDefault();
        } else if (k === "ArrowDown" || k === "s" || k === "S") {
          setDir(0, 1);
          e.preventDefault();
        } else if (k === "ArrowLeft" || k === "a" || k === "A") {
          setDir(-1, 0);
          e.preventDefault();
        } else if (k === "ArrowRight" || k === "d" || k === "D") {
          setDir(1, 0);
          e.preventDefault();
        } else if (k === "Escape") {
          endGame();
        }
        return;
      }
      if (k === " " || k === "Enter") {
        const target = e.target;
        if (
          target instanceof HTMLElement &&
          target.closest("button, a[href], input, select, textarea, [role='button']")
        ) {
          return;
        }
        start();
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, setDir, endGame, start]);

  // limpiar al desmontar
  useEffect(() => {
    return () => {
      clearInterval(timer.current);
      setNavigationLocked(false);
    };
  }, [setNavigationLocked]);

  return (
    <div className="arcade-game">
      {/* columna de info */}
      <div className="arcade-game__info">
        <div className="cx-label arcade-game__label">{dict.label}</div>
        <h2 className="arcade-game__title">
          {dict.title}
        </h2>
        <div className="arcade-game__stats">
          <div className="arcade-game__stat">
            <div className="mb-2 font-mono text-[10px] tracking-[.16em] text-white/40">
              {dict.score}
            </div>
            <div className="font-display text-xl text-cyan [text-shadow:0_0_16px_rgba(0,255,255,.5)]">
              {score}
            </div>
          </div>
          <div className="arcade-game__stat">
            <div className="mb-2 font-mono text-[10px] tracking-[.16em] text-white/40">
              {dict.best}
            </div>
            <div className="font-display text-xl text-blue">{best}</div>
          </div>
        </div>
        <button
          ref={helpTriggerRef}
          type="button"
          data-arcade-help
          disabled={status === "playing"}
          onClick={() => setHelpOpen(true)}
          className="arcade-game__help"
        >
          {dict.help}
        </button>
      </div>

      {/* tablero */}
      <div ref={boardRef} className="arcade-game__board">
        <div
          ref={frameRef}
          className="arcade-game__frame"
        >
          <canvas ref={canvasRef} className="arcade-game__canvas" />
          {status === "idle" && (
            <div className="absolute inset-3.5 flex flex-col items-center justify-center gap-[22px] bg-ink/82 text-center">
              <div className="font-display text-[13px] leading-[1.7] text-sky">
                {dict.insert}
              </div>
              <button
                onClick={start}
                className="animate-pulse-cta cursor-pointer border-none bg-cyan px-[26px] py-3.5 font-mono text-[13px] font-bold tracking-[.16em] text-ink shadow-[0_0_24px_rgba(0,255,255,.5)]"
              >
                {dict.press}
              </button>
            </div>
          )}
          {status === "over" && (
            <div className="absolute inset-3.5 flex flex-col items-center justify-center gap-[18px] bg-ink/85 text-center">
              <div className="font-display text-[15px] leading-[1.6] text-danger [text-shadow:0_0_18px_rgba(255,77,109,.5)]">
                {dict.overTitle}
              </div>
              <div className="font-mono text-xs text-white">
                {dict.score} <span className="text-cyan">{score}</span>&nbsp;·&nbsp;
                {dict.best}{" "}
                <span className="text-blue">{best}</span>
              </div>
              <button
                onClick={start}
                className="cursor-pointer border-none bg-cyan px-[22px] py-3 font-mono text-xs font-bold tracking-[.14em] text-ink shadow-[0_0_22px_rgba(0,255,255,.5)]"
              >
                {dict.retry}
              </button>
            </div>
          )}
        </div>

        {/* D-pad táctil (44px mínimo, touch target AA) */}
        <div className="grid grid-cols-[repeat(3,48px)] grid-rows-[repeat(2,48px)] gap-1.5">
          <span />
          <button onClick={() => setDir(0, -1)} aria-label={dict.up} className={DPAD_BTN}>
            ↑
          </button>
          <span />
          <button onClick={() => setDir(-1, 0)} aria-label={dict.left} className={DPAD_BTN}>
            ←
          </button>
          <button onClick={() => setDir(0, 1)} aria-label={dict.down} className={DPAD_BTN}>
            ↓
          </button>
          <button onClick={() => setDir(1, 0)} aria-label={dict.right} className={DPAD_BTN}>
            →
          </button>
        </div>
      </div>

      {helpOpen && (
        <dialog
          ref={helpDialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="arcade-help-title"
          className="arcade-help-dialog"
          onCancel={(event) => {
            event.preventDefault();
            setHelpOpen(false);
          }}
          onKeyDown={(event) => {
            if (event.key !== "Tab") return;
            const dialog = helpDialogRef.current;
            if (!dialog) return;
            const focusable = Array.from(
              dialog.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")
            );
            if (focusable.length === 0) return;
            const current = focusable.indexOf(document.activeElement as HTMLElement);
            const next = event.shiftKey
              ? current <= 0
                ? focusable.length - 1
                : current - 1
              : current < 0 || current >= focusable.length - 1
                ? 0
                : current + 1;
            event.preventDefault();
            focusable[next]?.focus();
          }}
        >
          <div className="arcade-help-dialog__panel">
            <button
              type="button"
              aria-label={dict.closeHelp}
              onClick={() => setHelpOpen(false)}
              className="arcade-help-dialog__close"
            >
              ✕
            </button>
            <div className="cx-label">{dict.label}</div>
            <h3 id="arcade-help-title" className="arcade-help-dialog__title">
              {dict.helpTitle}
            </h3>
            <p className="arcade-help-dialog__copy">{dict.copy}</p>
            <div className="arcade-help-dialog__controls">
              <div>{dict.controls1}</div>
              <div>{dict.controls2}</div>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
