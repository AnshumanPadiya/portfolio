"use client";

import { Fragment, useState } from "react";

interface TopicNote {
  readonly word: string;
  readonly note: string;
}

const TOPICS: readonly TopicNote[] = [
  { word: "tech", note: "systems & craft" },
  { word: "AI", note: "models & tooling" },
  { word: "space", note: "orbits & scale" },
  { word: "chess", note: "♘ patterns & tactics" },
  { word: "psychology", note: "minds & mental models" },
];

interface BioTopicsLineProps {
  readonly text: string;
}

export function BioTopicsLine({ text }: BioTopicsLineProps) {
  const [activeTopic, setActiveTopic] = useState<string | null>(null);

  const pattern = new RegExp(`\\b(${TOPICS.map((t) => t.word).join("|")})\\b`, "g");
  const parts = text.split(pattern);
  const topicMap = new Map(TOPICS.map((t) => [t.word, t.note]));

  return (
    <p>
      {parts.map((part, index) => {
        const note = topicMap.get(part);
        if (!note) {
          return <Fragment key={index}>{part}</Fragment>;
        }

        const isOpen = activeTopic === part;

        return (
          <span
            key={index}
            tabIndex={0}
            onMouseEnter={() => setActiveTopic(part)}
            onMouseLeave={() => setActiveTopic((cur) => (cur === part ? null : cur))}
            onFocus={() => setActiveTopic(part)}
            onBlur={() => setActiveTopic((cur) => (cur === part ? null : cur))}
            className="relative inline-block cursor-default underline decoration-dotted decoration-ink/25 underline-offset-4 transition-colors duration-200 hover:text-ink hover:decoration-ink-accent focus-visible:decoration-ink-accent"
          >
            {part}
            <span
              role="tooltip"
              aria-hidden={!isOpen}
              className={[
                "pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap border border-ink/15 bg-parchment-deep/95 px-2.5 py-1 font-mono text-[10.5px] tracking-[0.04em] text-ink-muted shadow-xs backdrop-blur-[2px] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                isOpen
                  ? "translate-y-0 opacity-100"
                  : "translate-y-1 opacity-0",
              ].join(" ")}
            >
              {note}
            </span>
          </span>
        );
      })}
    </p>
  );
}
