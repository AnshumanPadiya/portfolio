"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

type DomainId = "tech" | "AI" | "space" | "chess" | "psychology";

interface DomainNode {
  readonly id: DomainId;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly labelY: number;
  readonly spokeD: string;
  readonly drawDelayMs: number;
  readonly caption: string;
}

interface OuterLink {
  readonly id: string;
  readonly from: DomainId;
  readonly to: DomainId;
  readonly d: string;
}

interface ActivePulse {
  readonly pathId: DomainId;
  readonly direction: 1 | -1;
  readonly startTime: number;
  readonly duration: number;
  readonly accent: boolean;
  readonly relayTo?: readonly DomainId[];
}

const CENTER_X = 280;
const CENTER_Y = 78;
const POOL_SIZE = 8;
const DEFAULT_CAPTION = "connecting dots across domains · click any node";

const NODES: readonly DomainNode[] = [
  {
    id: "tech",
    label: "tech",
    x: 72,
    y: 54,
    labelY: 36,
    spokeD: "M 72 54 Q 176 46 280 78",
    drawDelayMs: 80,
    caption: "tech × systems — building & breaking to understand",
  },
  {
    id: "AI",
    label: "AI",
    x: 156,
    y: 118,
    labelY: 138,
    spokeD: "M 156 118 Q 214 106 280 78",
    drawDelayMs: 180,
    caption: "AI × craft — models, agents & tooling",
  },
  {
    id: "space",
    label: "space",
    x: 280,
    y: 24,
    labelY: 12,
    spokeD: "M 280 24 Q 290 50 280 78",
    drawDelayMs: 260,
    caption: "space × scale — orbits & big questions",
  },
  {
    id: "chess",
    label: "chess",
    x: 404,
    y: 118,
    labelY: 138,
    spokeD: "M 404 118 Q 346 106 280 78",
    drawDelayMs: 180,
    caption: "chess × intuition — patterns, calculation & tactics",
  },
  {
    id: "psychology",
    label: "psychology",
    x: 488,
    y: 54,
    labelY: 36,
    spokeD: "M 488 54 Q 384 46 280 78",
    drawDelayMs: 80,
    caption: "psychology × design — minds & mental models",
  },
];

const OUTER_LINKS: readonly OuterLink[] = [
  { id: "tech-ai", from: "tech", to: "AI", d: "M 72 54 Q 98 96 156 118" },
  { id: "tech-space", from: "tech", to: "space", d: "M 72 54 Q 170 20 280 24" },
  {
    id: "space-psych",
    from: "space",
    to: "psychology",
    d: "M 280 24 Q 390 20 488 54",
  },
  {
    id: "psych-chess",
    from: "psychology",
    to: "chess",
    d: "M 488 54 Q 462 96 404 118",
  },
  { id: "ai-chess", from: "AI", to: "chess", d: "M 156 118 Q 280 136 404 118" },
];

const AMBIENT_PAIRS: readonly (readonly [DomainId, DomainId])[] = [
  ["tech", "AI"],
  ["chess", "psychology"],
  ["space", "tech"],
  ["AI", "chess"],
  ["psychology", "space"],
];

const RELAY_NEIGHBORS: Record<DomainId, readonly [DomainId, DomainId]> = {
  tech: ["AI", "space"],
  AI: ["chess", "tech"],
  space: ["tech", "psychology"],
  chess: ["AI", "psychology"],
  psychology: ["space", "chess"],
};

const ALL_DOMAINS: readonly DomainId[] = [
  "tech",
  "AI",
  "space",
  "chess",
  "psychology",
];

const POOL_INDICES = Array.from({ length: POOL_SIZE }, (_, i) => i);

export function InkConstellation() {
  const [hovered, setHovered] = useState<DomainId | "center" | null>(null);
  const [litNode, setLitNode] = useState<DomainId | null>(null);
  const [centerPingKey, setCenterPingKey] = useState(0);
  const [foldFlipped, setFoldFlipped] = useState(false);

  const spokeRefs = useRef<Record<DomainId, SVGPathElement | null>>({
    tech: null,
    AI: null,
    space: null,
    chess: null,
    psychology: null,
  });

  const pulseGroupRefs = useRef<Array<SVGGElement | null>>([]);
  const pulseHaloRefs = useRef<Array<SVGCircleElement | null>>([]);
  const pulseDotRefs = useRef<Array<SVGCircleElement | null>>([]);

  const activePulsesRef = useRef<ActivePulse[]>([]);
  const rafRef = useRef(0);
  const litTimerRef = useRef<number | null>(null);
  const reducedMotionRef = useRef(false);

  const flashNode = useCallback((id: DomainId) => {
    setLitNode(id);
    if (litTimerRef.current !== null) {
      window.clearTimeout(litTimerRef.current);
    }
    litTimerRef.current = window.setTimeout(() => {
      setLitNode((cur) => (cur === id ? null : cur));
      litTimerRef.current = null;
    }, 650);
  }, []);

  const stepRef = useRef<(now: number) => void>(() => {});

  const startLoop = useCallback(() => {
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame((now) => stepRef.current(now));
    }
  }, []);

  const enqueuePulse = useCallback(
    (
      pathId: DomainId,
      direction: 1 | -1,
      duration: number,
      accent: boolean,
      relayTo?: readonly DomainId[]
    ) => {
      if (reducedMotionRef.current) return;

      const list = activePulsesRef.current;
      if (list.length >= POOL_SIZE) {
        list.shift();
      }
      list.push({
        pathId,
        direction,
        startTime: performance.now(),
        duration,
        accent,
        relayTo,
      });
      startLoop();
    },
    [startLoop]
  );

  useEffect(() => {
    stepRef.current = (now: number) => {
      rafRef.current = 0;
      const pulses = activePulsesRef.current;
      const survivors: ActivePulse[] = [];
      const spawned: ActivePulse[] = [];

      for (const pulse of pulses) {
        const elapsed = now - pulse.startTime;
        const raw = Math.min(1, Math.max(0, elapsed / pulse.duration));

        if (raw >= 1) {
          if (pulse.direction === 1) {
            setCenterPingKey((k) => k + 1);
            if (pulse.relayTo) {
              for (const target of pulse.relayTo) {
                spawned.push({
                  pathId: target,
                  direction: -1,
                  startTime: now,
                  duration: 900,
                  accent: pulse.accent,
                });
              }
            }
          } else {
            flashNode(pulse.pathId);
          }
        } else {
          survivors.push(pulse);
        }
      }

      const nextPulses = [...survivors, ...spawned].slice(-POOL_SIZE);
      activePulsesRef.current = nextPulses;

      for (let i = 0; i < POOL_SIZE; i++) {
        const groupEl = pulseGroupRefs.current[i];
        if (!groupEl) continue;

        const pulse = nextPulses[i];
        if (!pulse) {
          groupEl.setAttribute("opacity", "0");
          continue;
        }

        const pathEl = spokeRefs.current[pulse.pathId];
        if (!pathEl) {
          groupEl.setAttribute("opacity", "0");
          continue;
        }

        const raw = Math.min(1, Math.max(0, (now - pulse.startTime) / pulse.duration));
        const eased =
          raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
        const progress = pulse.direction === 1 ? eased : 1 - eased;
        const pt = pathEl.getPointAtLength(progress * pathEl.getTotalLength());

        // Gentle fade at exact ends so ink droplets emerge & dissolve smoothly
        const edgeFade = Math.min(1, raw * 8, (1 - raw) * 8);
        const color = pulse.accent ? "var(--ink-accent)" : "var(--ink)";

        groupEl.setAttribute("transform", `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
        groupEl.setAttribute("opacity", edgeFade.toFixed(3));

        const haloEl = pulseHaloRefs.current[i];
        const dotEl = pulseDotRefs.current[i];
        if (haloEl) haloEl.setAttribute("fill", color);
        if (dotEl) dotEl.setAttribute("fill", color);
      }

      if (nextPulses.length > 0) {
        rafRef.current = requestAnimationFrame((t) => stepRef.current(t));
      }
    };
  }, [flashNode]);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let pairIdx = 0;
    let startTimer: number | null = null;
    let intervalId: number | null = null;

    const triggerAmbient = () => {
      if (document.hidden) return;
      const pair = AMBIENT_PAIRS[pairIdx % AMBIENT_PAIRS.length];
      pairIdx += 1;
      if (!pair) return;

      const [from, to] = pair;
      flashNode(from);
      enqueuePulse(from, 1, 1050, pairIdx % 2 === 0, [to]);
    };

    if (!reducedMotionRef.current) {
      startTimer = window.setTimeout(() => {
        triggerAmbient();
        intervalId = window.setInterval(triggerAmbient, 3100);
      }, 1050);
    }

    return () => {
      if (startTimer !== null) window.clearTimeout(startTimer);
      if (intervalId !== null) window.clearInterval(intervalId);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (litTimerRef.current !== null) window.clearTimeout(litTimerRef.current);
    };
  }, [enqueuePulse, flashNode]);

  const handleNodeHover = (id: DomainId) => {
    setHovered(id);
    enqueuePulse(id, 1, 780, true);
  };

  const handleNodeActivate = (id: DomainId) => {
    setFoldFlipped((f) => !f);
    flashNode(id);
    enqueuePulse(id, 1, 720, true, RELAY_NEIGHBORS[id]);
  };

  const handleCenterActivate = () => {
    setFoldFlipped((f) => !f);
    setCenterPingKey((k) => k + 1);
    for (const domain of ALL_DOMAINS) {
      enqueuePulse(domain, -1, 880, true);
    }
  };

  const onKeyActivate = (action: () => void) => (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      action();
    }
  };

  const caption =
    hovered === "center"
      ? "intersection — build, break & connect the dots"
      : hovered
        ? NODES.find((n) => n.id === hovered)?.caption ?? DEFAULT_CAPTION
        : DEFAULT_CAPTION;

  return (
    <div className="mb-7 w-full max-w-[560px]">
      <svg
        viewBox="0 0 560 152"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Interactive hairline ink constellation connecting tech, AI, space, chess, and psychology at a central paper-fold intersection"
        className="w-full h-auto overflow-visible select-none"
      >
        {/* Subtle left & right drafting registration crosshairs */}
        <g stroke="var(--ink)" strokeOpacity="0.18" strokeWidth="0.8">
          <path d="M 14 78 H 22 M 18 74 V 82" />
          <path d="M 538 78 H 546 M 542 74 V 82" />
        </g>

        {/* Faint drafting compass circle around center intersection */}
        <circle
          cx={CENTER_X}
          cy={CENTER_Y}
          r="28"
          stroke="var(--ink)"
          strokeOpacity="0.1"
          strokeWidth="0.75"
          strokeDasharray="2 3.5"
        />

        {/* Faint outer dashed constellation links */}
        {OUTER_LINKS.map((link) => {
          const highlighted =
            hovered === "center" ||
            hovered === link.from ||
            hovered === link.to;
          return (
            <path
              key={link.id}
              d={link.d}
              stroke={highlighted ? "var(--ink-accent)" : "var(--ink)"}
              strokeOpacity={highlighted ? 0.36 : 0.14}
              strokeWidth="0.85"
              strokeDasharray="2.5 3.5"
              className="transition-[stroke,stroke-opacity] duration-300"
            />
          );
        })}

        {/* Primary curved hairline ink spokes (draw-on on mount) */}
        {NODES.map((node) => {
          const highlighted =
            hovered === "center" || hovered === node.id || litNode === node.id;
          return (
            <path
              key={node.id}
              ref={(el) => {
                spokeRefs.current[node.id] = el;
              }}
              d={node.spokeD}
              pathLength={1}
              style={{ "--draw-delay": `${node.drawDelayMs}ms` } as CSSProperties}
              stroke={highlighted ? "var(--ink-accent)" : "var(--ink)"}
              strokeOpacity={highlighted ? 0.65 : 0.25}
              strokeWidth={highlighted ? 1.15 : 0.9}
              className="ink-stroke-draw transition-[stroke,stroke-opacity,stroke-width] duration-300"
            />
          );
        })}

        {/* Travelling ink droplet pool (updated directly via rAF) */}
        <g pointerEvents="none">
          {POOL_INDICES.map((index) => (
            <g
              key={index}
              ref={(el) => {
                pulseGroupRefs.current[index] = el;
              }}
              opacity="0"
            >
              <circle
                ref={(el) => {
                  pulseHaloRefs.current[index] = el;
                }}
                cx="0"
                cy="0"
                r="6.5"
                fill="var(--ink)"
                fillOpacity="0.16"
              />
              <circle
                ref={(el) => {
                  pulseDotRefs.current[index] = el;
                }}
                cx="0"
                cy="0"
                r="2.6"
                fill="var(--ink)"
              />
            </g>
          ))}
        </g>

        {/* Center intersection FoldMark emblem */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Send ink pulse from the center intersection to all domains"
          onMouseEnter={() => setHovered("center")}
          onMouseLeave={() => setHovered((cur) => (cur === "center" ? null : cur))}
          onFocus={() => setHovered("center")}
          onBlur={() => setHovered((cur) => (cur === "center" ? null : cur))}
          onClick={handleCenterActivate}
          onKeyDown={onKeyActivate(handleCenterActivate)}
          className="cursor-pointer focus:outline-none"
        >
          {/* Invisible hit target */}
          <circle cx={CENTER_X} cy={CENTER_Y} r="20" fill="transparent" />

          {centerPingKey > 0 ? (
            <path
              key={centerPingKey}
              d={`M${CENTER_X} ${CENTER_Y - 13}L${CENTER_X + 13} ${CENTER_Y}L${CENTER_X} ${CENTER_Y + 13}L${CENTER_X - 13} ${CENTER_Y}Z`}
              fill="none"
              stroke="var(--ink-accent)"
              strokeWidth="1"
              className="ink-ping"
            />
          ) : null}

          <path
            d={`M${CENTER_X} ${CENTER_Y - 13}L${CENTER_X + 13} ${CENTER_Y}L${CENTER_X} ${CENTER_Y + 13}L${CENTER_X - 13} ${CENTER_Y}Z`}
            fill="var(--bg-parchment)"
            stroke={hovered === "center" ? "var(--ink-accent)" : "var(--ink)"}
            strokeOpacity={hovered === "center" ? 0.95 : 0.65}
            strokeWidth="1.15"
            className="transition-[stroke,stroke-opacity] duration-250"
          />
          <path
            d={`M${CENTER_X} ${CENTER_Y - 13}V${CENTER_Y + 13}M${CENTER_X - 13} ${CENTER_Y}H${CENTER_X + 13}`}
            stroke="var(--ink)"
            strokeOpacity="0.32"
            strokeWidth="0.75"
          />
          <path
            d={`M${CENTER_X} ${CENTER_Y - 13}L${CENTER_X + 6.5} ${CENTER_Y}L${CENTER_X} ${CENTER_Y + 13}`}
            stroke={
              hovered === "center" || foldFlipped
                ? "var(--ink-accent)"
                : "var(--ink)"
            }
            strokeOpacity="0.75"
            strokeWidth="0.85"
            style={{
              transform: foldFlipped ? "scaleX(-1)" : "scaleX(1)",
            }}
            className="constellation-crease transition-[transform,stroke] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          />
        </g>

        {/* Five domain nodes */}
        {NODES.map((node) => {
          const isActive = hovered === node.id || litNode === node.id;
          return (
            <g
              key={node.id}
              role="button"
              tabIndex={0}
              aria-label={`Connect ${node.label} to other domains`}
              onMouseEnter={() => handleNodeHover(node.id)}
              onMouseLeave={() =>
                setHovered((cur) => (cur === node.id ? null : cur))
              }
              onFocus={() => handleNodeHover(node.id)}
              onBlur={() =>
                setHovered((cur) => (cur === node.id ? null : cur))
              }
              onClick={() => handleNodeActivate(node.id)}
              onKeyDown={onKeyActivate(() => handleNodeActivate(node.id))}
              className="cursor-pointer focus:outline-none"
            >
              {/* Generous invisible hit area */}
              <circle cx={node.x} cy={node.y} r="18" fill="transparent" />

              {/* Outer ring */}
              <circle
                cx={node.x}
                cy={node.y}
                r={isActive ? 6.5 : 4.5}
                fill="var(--bg-parchment)"
                stroke={isActive ? "var(--ink-accent)" : "var(--ink)"}
                strokeOpacity={isActive ? 0.9 : 0.45}
                strokeWidth="1"
                className="transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
              {/* Inner ink dot */}
              <circle
                cx={node.x}
                cy={node.y}
                r="1.9"
                fill={isActive ? "var(--ink-accent)" : "var(--ink)"}
                fillOpacity={isActive ? 1 : 0.7}
                className="transition-colors duration-250"
              />

              {/* Domain mono label */}
              <text
                x={node.x}
                y={node.labelY}
                textAnchor="middle"
                fill={isActive ? "var(--ink)" : "var(--ink-faint)"}
                fontSize="10"
                fontFamily="var(--font-mono)"
                letterSpacing="0.1em"
                className="transition-colors duration-250"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      <p
        aria-live="polite"
        className="mt-1 min-h-[1.4em] text-center font-mono text-[10.5px] tracking-[0.04em] text-ink-faint/85 transition-opacity duration-200"
      >
        {caption}
      </p>
    </div>
  );
}
