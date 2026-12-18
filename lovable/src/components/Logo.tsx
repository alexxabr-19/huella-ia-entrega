export function PawMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <g className="fill-primary-foreground">
        <ellipse cx="16" cy="20.5" rx="6" ry="5" />
        <circle cx="8.5" cy="14" r="2.4" />
        <circle cx="13" cy="9.5" r="2.5" />
        <circle cx="19" cy="9.5" r="2.5" />
        <circle cx="23.5" cy="14" r="2.4" />
      </g>
    </svg>
  );
}
