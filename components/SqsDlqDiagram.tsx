"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type NodeId = "checkout" | "queue" | "consumer" | "dlq" | "slack";
type PathId = "checkoutToQueue" | "queueToConsumer" | "retry" | "toDlq" | "toSlack" | "redrive";

interface PacketState {
  readonly x: number;
  readonly y: number;
  readonly accent: boolean;
}

const MAX_VISUAL_RETRIES = 3;

export function SqsDlqDiagram() {
  const [busy, setBusy] = useState(false);
  const [activeNode, setActiveNode] = useState<NodeId | null>(null);
  const [packet, setPacket] = useState<PacketState | null>(null);
  const [dlqCount, setDlqCount] = useState(0);
  const [processedCount, setProcessedCount] = useState(0);
  const [retryAttempt, setRetryAttempt] = useState(0);
  const [slackPingKey, setSlackPingKey] = useState(0);
  const [status, setStatus] = useState(
    "Click an action below to trace a payment event through the queue."
  );

  const pathRefs = useRef<Record<PathId, SVGPathElement | null>>({
    checkoutToQueue: null,
    queueToConsumer: null,
    retry: null,
    toDlq: null,
    toSlack: null,
    redrive: null,
  });

  const cancelledRef = useRef(false);
  const rafRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    cancelledRef.current = false;
    return () => {
      cancelledRef.current = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const wait = useCallback((ms: number) => {
    return new Promise<void>((resolve) => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      timeoutRef.current = window.setTimeout(
        () => {
          timeoutRef.current = null;
          resolve();
        },
        reduced ? Math.min(ms, 120) : ms
      );
    });
  }, []);

  const travelPath = useCallback(
    (pathId: PathId, durationMs: number, accent: boolean) => {
      return new Promise<void>((resolve) => {
        const pathEl = pathRefs.current[pathId];
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        if (!pathEl || reduced) {
          if (pathEl) {
            const end = pathEl.getPointAtLength(pathEl.getTotalLength());
            setPacket({ x: end.x, y: end.y, accent });
          }
          timeoutRef.current = window.setTimeout(() => {
            timeoutRef.current = null;
            resolve();
          }, 120);
          return;
        }

        const totalLength = pathEl.getTotalLength();
        const start = performance.now();

        const step = (now: number) => {
          if (cancelledRef.current) {
            resolve();
            return;
          }

          const raw = Math.min(1, (now - start) / durationMs);
          // Smooth ease-in-out cubic
          const t =
            raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
          const pt = pathEl.getPointAtLength(t * totalLength);
          setPacket({ x: pt.x, y: pt.y, accent });

          if (raw < 1) {
            rafRef.current = requestAnimationFrame(step);
          } else {
            rafRef.current = 0;
            resolve();
          }
        };

        rafRef.current = requestAnimationFrame(step);
      });
    },
    []
  );

  const sendSuccess = async () => {
    if (busy) return;
    setBusy(true);
    setRetryAttempt(0);

    setActiveNode("checkout");
    setStatus("checkout-api enqueues a new payment event…");
    await wait(220);
    if (cancelledRef.current) return;

    await travelPath("checkoutToQueue", 460, false);
    if (cancelledRef.current) return;

    setActiveNode("queue");
    setStatus("Message buffered in newPaymentQueue (Standard Queue).");
    await wait(260);
    if (cancelledRef.current) return;

    await travelPath("queueToConsumer", 460, false);
    if (cancelledRef.current) return;

    setActiveNode("consumer");
    setPacket(null);
    setStatus("payment-consumer locks visibility timeout and processes payment.");
    await wait(440);
    if (cancelledRef.current) return;

    setProcessedCount((c) => c + 1);
    setStatus("Processed cleanly — message deleted from newPaymentQueue.");
    await wait(320);
    if (cancelledRef.current) return;

    setActiveNode(null);
    setBusy(false);
  };

  const simulateFailure = async () => {
    if (busy) return;
    setBusy(true);
    setRetryAttempt(0);

    setActiveNode("checkout");
    setStatus("checkout-api enqueues a malformed payment event…");
    await wait(200);
    if (cancelledRef.current) return;

    await travelPath("checkoutToQueue", 420, true);
    if (cancelledRef.current) return;

    for (let attempt = 1; attempt <= MAX_VISUAL_RETRIES; attempt++) {
      setActiveNode("queue");
      await wait(160);
      if (cancelledRef.current) return;

      await travelPath("queueToConsumer", 400, true);
      if (cancelledRef.current) return;

      setActiveNode("consumer");
      setPacket(null);
      setRetryAttempt(attempt);

      if (attempt < MAX_VISUAL_RETRIES) {
        setStatus(
          `Attempt ${attempt}/${MAX_VISUAL_RETRIES} failed — visibility timeout expires, returning to queue…`
        );
        await wait(380);
        if (cancelledRef.current) return;

        await travelPath("retry", 560, true);
        if (cancelledRef.current) return;
      } else {
        setStatus(
          `Attempt ${attempt}/${MAX_VISUAL_RETRIES} failed — max retries exceeded, routing to DLQ…`
        );
        await wait(400);
        if (cancelledRef.current) return;
      }
    }

    await travelPath("toDlq", 580, true);
    if (cancelledRef.current) return;

    setActiveNode("dlq");
    setDlqCount((c) => c + 1);
    setRetryAttempt(0);
    setStatus("Isolated in newPaymentDlq — firing Slack alert for inspection.");
    await wait(240);
    if (cancelledRef.current) return;

    await travelPath("toSlack", 360, true);
    if (cancelledRef.current) return;

    setPacket(null);
    setActiveNode("slack");
    setSlackPingKey((k) => k + 1);
    await wait(620);
    if (cancelledRef.current) return;

    setActiveNode(null);
    setBusy(false);
  };

  const redrive = async () => {
    if (busy || dlqCount === 0) return;
    setBusy(true);
    setRetryAttempt(0);

    setActiveNode("dlq");
    setDlqCount((c) => Math.max(0, c - 1));
    setStatus("Redrive policy moving message back to newPaymentQueue…");
    await wait(200);
    if (cancelledRef.current) return;

    await travelPath("redrive", 680, true);
    if (cancelledRef.current) return;

    setActiveNode("queue");
    setStatus("Redriven message back in newPaymentQueue after fix deployed.");
    await wait(240);
    if (cancelledRef.current) return;

    await travelPath("queueToConsumer", 460, false);
    if (cancelledRef.current) return;

    setActiveNode("consumer");
    setPacket(null);
    setStatus("payment-consumer reprocesses the recovered event.");
    await wait(420);
    if (cancelledRef.current) return;

    setProcessedCount((c) => c + 1);
    setStatus("Recovered cleanly — no payment event lost.");
    await wait(300);
    if (cancelledRef.current) return;

    setActiveNode(null);
    setBusy(false);
  };

  const boxStroke = (id: NodeId, accentWhenActive = false) => {
    if (activeNode !== id) return "var(--ink)";
    return accentWhenActive ? "var(--ink-accent)" : "var(--ink)";
  };

  const boxStrokeOpacity = (id: NodeId) => (activeNode === id ? 0.9 : 0.35);

  return (
    <figure className="my-8 border border-ink/15 bg-parchment-deep/45 px-4 pt-5 pb-4 sm:px-6">
      <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
        <span>Interactive Flow — Payment Queue &amp; DLQ</span>
        <span>
          Processed: {processedCount} · DLQ: {dlqCount}
        </span>
      </div>

      <svg
        viewBox="0 0 660 272"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Interactive architecture diagram of checkout-api, newPaymentQueue, payment-consumer, newPaymentDlq, Slack Alert, and redrive policy"
        className="w-full h-auto select-none"
      >
        <defs>
          <marker
            id="ink-arrow"
            viewBox="0 0 8 8"
            refX="6.5"
            refY="4"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path
              d="M1 1.2L6.5 4L1 6.8"
              fill="none"
              stroke="var(--ink)"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>
          <marker
            id="accent-arrow"
            viewBox="0 0 8 8"
            refX="6.5"
            refY="4"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path
              d="M1 1.2L6.5 4L1 6.8"
              fill="none"
              stroke="var(--ink-accent)"
              strokeOpacity="0.7"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>
        </defs>

        {/* Connector paths */}
        <path
          ref={(el) => {
            pathRefs.current.checkoutToQueue = el;
          }}
          d="M 142 86 L 194 86"
          stroke="var(--ink)"
          strokeOpacity="0.35"
          strokeWidth="1.15"
          markerEnd="url(#ink-arrow)"
        />
        <path
          ref={(el) => {
            pathRefs.current.queueToConsumer = el;
          }}
          d="M 366 86 L 418 86"
          stroke="var(--ink)"
          strokeOpacity="0.35"
          strokeWidth="1.15"
          markerEnd="url(#ink-arrow)"
        />
        <path
          ref={(el) => {
            pathRefs.current.retry = el;
          }}
          d="M 494 58 C 494 18, 282 18, 282 58"
          stroke="var(--ink-accent)"
          strokeOpacity="0.42"
          strokeWidth="1"
          strokeDasharray="3 3"
          markerEnd="url(#accent-arrow)"
        />
        <path
          ref={(el) => {
            pathRefs.current.toDlq = el;
          }}
          d="M 494 114 L 494 152 L 434 152 L 434 190"
          stroke="var(--ink-accent)"
          strokeOpacity="0.55"
          strokeWidth="1.15"
          markerEnd="url(#accent-arrow)"
        />
        <path
          ref={(el) => {
            pathRefs.current.toSlack = el;
          }}
          d="M 508 218 L 548 218"
          stroke="var(--ink-accent)"
          strokeOpacity="0.55"
          strokeWidth="1.15"
          markerEnd="url(#accent-arrow)"
        />
        <path
          ref={(el) => {
            pathRefs.current.redrive = el;
          }}
          d="M 360 218 L 282 218 L 282 116"
          stroke="var(--ink)"
          strokeOpacity="0.38"
          strokeWidth="1.1"
          strokeDasharray="4 3"
          markerEnd="url(#ink-arrow)"
        />

        {/* Edge labels */}
        <text
          x="388"
          y="22"
          textAnchor="middle"
          fill="var(--ink-faint)"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
          letterSpacing="0.04em"
        >
          visibility timeout · retry
        </text>
        <text
          x="505"
          y="148"
          textAnchor="start"
          fill="var(--ink-faint)"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
          letterSpacing="0.03em"
        >
          max retries
        </text>
        <text
          x="270"
          y="174"
          textAnchor="end"
          fill="var(--ink-faint)"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
          letterSpacing="0.03em"
        >
          redrive policy
        </text>

        {/* checkout-api */}
        <g>
          <rect
            x="16"
            y="58"
            width="126"
            height="56"
            rx="2"
            fill="var(--bg-parchment)"
            stroke={boxStroke("checkout")}
            strokeOpacity={boxStrokeOpacity("checkout")}
            strokeWidth={activeNode === "checkout" ? 1.4 : 1}
          />
          <text
            x="79"
            y="82"
            textAnchor="middle"
            fill="var(--ink)"
            fontSize="11.5"
            fontFamily="var(--font-mono)"
          >
            checkout-api
          </text>
          <text
            x="79"
            y="99"
            textAnchor="middle"
            fill="var(--ink-faint)"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
          >
            (ECS)
          </text>
        </g>

        {/* newPaymentQueue */}
        <g>
          <rect
            x="196"
            y="58"
            width="170"
            height="56"
            rx="2"
            fill="var(--bg-parchment)"
            stroke={boxStroke("queue")}
            strokeOpacity={boxStrokeOpacity("queue")}
            strokeWidth={activeNode === "queue" ? 1.4 : 1}
          />
          <text
            x="281"
            y="82"
            textAnchor="middle"
            fill="var(--ink)"
            fontSize="11.5"
            fontFamily="var(--font-mono)"
          >
            newPaymentQueue
          </text>
          <text
            x="281"
            y="99"
            textAnchor="middle"
            fill="var(--ink-faint)"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
          >
            (Standard Queue)
          </text>
        </g>

        {/* payment-consumer */}
        <g>
          <rect
            x="420"
            y="58"
            width="150"
            height="56"
            rx="2"
            fill="var(--bg-parchment)"
            stroke={boxStroke("consumer", retryAttempt > 0)}
            strokeOpacity={boxStrokeOpacity("consumer")}
            strokeWidth={activeNode === "consumer" ? 1.4 : 1}
          />
          <text
            x="495"
            y="82"
            textAnchor="middle"
            fill="var(--ink)"
            fontSize="11.5"
            fontFamily="var(--font-mono)"
          >
            payment-consumer
          </text>
          <text
            x="495"
            y="99"
            textAnchor="middle"
            fill={retryAttempt > 0 ? "var(--ink-accent)" : "var(--ink-faint)"}
            fontSize="9.5"
            fontFamily="var(--font-mono)"
          >
            {retryAttempt > 0
              ? `retry ${retryAttempt}/${MAX_VISUAL_RETRIES}`
              : "(ECS)"}
          </text>
        </g>

        {/* newPaymentDlq */}
        <g>
          <rect
            x="360"
            y="190"
            width="148"
            height="56"
            rx="2"
            fill="var(--bg-parchment)"
            stroke={
              dlqCount > 0 || activeNode === "dlq"
                ? "var(--ink-accent)"
                : "var(--ink)"
            }
            strokeOpacity={
              activeNode === "dlq" ? 0.95 : dlqCount > 0 ? 0.65 : 0.35
            }
            strokeWidth={activeNode === "dlq" ? 1.4 : 1}
          />
          <text
            x="434"
            y="214"
            textAnchor="middle"
            fill="var(--ink)"
            fontSize="11.5"
            fontFamily="var(--font-mono)"
          >
            newPaymentDlq
          </text>
          <text
            x="434"
            y="231"
            textAnchor="middle"
            fill={dlqCount > 0 ? "var(--ink-accent)" : "var(--ink-faint)"}
            fontSize="9.5"
            fontFamily="var(--font-mono)"
          >
            {dlqCount > 0
              ? `${dlqCount} failed ${dlqCount === 1 ? "msg" : "msgs"}`
              : "(DLQ)"}
          </text>
        </g>

        {/* Slack Alert */}
        <g>
          {slackPingKey > 0 ? (
            <rect
              key={slackPingKey}
              x="550"
              y="196"
              width="94"
              height="44"
              rx="2"
              fill="none"
              stroke="var(--ink-accent)"
              strokeWidth="1.2"
              className="ink-ping"
            />
          ) : null}
          <rect
            x="550"
            y="196"
            width="94"
            height="44"
            rx="2"
            fill="var(--bg-parchment)"
            stroke={boxStroke("slack", true)}
            strokeOpacity={boxStrokeOpacity("slack")}
            strokeWidth={activeNode === "slack" ? 1.4 : 1}
          />
          <text
            x="597"
            y="222"
            textAnchor="middle"
            fill={activeNode === "slack" ? "var(--ink-accent)" : "var(--ink)"}
            fontSize="11"
            fontFamily="var(--font-mono)"
          >
            Slack Alert
          </text>
        </g>

        {/* Travelling ink packet */}
        {packet ? (
          <g>
            <circle
              cx={packet.x}
              cy={packet.y}
              r="7.5"
              fill={packet.accent ? "var(--ink-accent)" : "var(--ink)"}
              fillOpacity="0.16"
            />
            <circle
              cx={packet.x}
              cy={packet.y}
              r="3.8"
              fill={packet.accent ? "var(--ink-accent)" : "var(--ink)"}
            />
          </g>
        ) : null}
      </svg>

      {/* Controls & live narration */}
      <div className="mt-4 flex flex-col items-center gap-3 border-t border-ink/10 pt-3.5">
        <div className="flex flex-wrap items-center justify-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.11em]">
          <button
            type="button"
            onClick={sendSuccess}
            disabled={busy}
            className="cursor-pointer border border-ink/25 bg-parchment/80 px-3 py-1.5 text-ink transition-colors duration-200 hover:border-ink hover:bg-parchment disabled:cursor-not-allowed disabled:opacity-40"
          >
            Send event
          </button>
          <button
            type="button"
            onClick={simulateFailure}
            disabled={busy}
            className="cursor-pointer border border-ink-accent/45 bg-parchment/80 px-3 py-1.5 text-ink-accent transition-colors duration-200 hover:border-ink-accent hover:bg-parchment disabled:cursor-not-allowed disabled:opacity-40"
          >
            Simulate failure
          </button>
          <button
            type="button"
            onClick={redrive}
            disabled={busy || dlqCount === 0}
            className="cursor-pointer border border-ink/25 bg-parchment/80 px-3 py-1.5 text-ink transition-colors duration-200 hover:border-ink-accent hover:text-ink-accent disabled:cursor-not-allowed disabled:opacity-35"
          >
            Redrive{dlqCount > 0 ? ` (${dlqCount})` : ""}
          </button>
        </div>

        <figcaption
          aria-live="polite"
          className="min-h-[1.5em] text-center font-mono text-[11px] tracking-[0.02em] text-ink-faint"
        >
          {status}
        </figcaption>
      </div>
    </figure>
  );
}
