interface FoldMarkProps {
  readonly className?: string;
}

/**
 * A minimal geometric paper-fold emblem rendered with hairline ink strokes.
 * Serves as a quiet personal colophon across the header, favicon, and essays.
 */
export function FoldMark({ className = "h-3.5 w-3.5" }: FoldMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 2.5L21.5 12L12 21.5L2.5 12L12 2.5Z"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M12 2.5V21.5M2.5 12H21.5"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeOpacity="0.45"
      />
      <path
        d="M12 2.5L16.75 12L12 21.5"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeOpacity="0.7"
        className="fold-crease"
      />
    </svg>
  );
}
