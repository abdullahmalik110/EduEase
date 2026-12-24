export function Logo({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 ${className}`} aria-hidden>
      <rect width="32" height="32" rx="11" fill="var(--color-leaf)" />
      <path d="M9.5 9.5h13M9.5 16h8.5M9.5 22.5h13" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="22.7" cy="16" r="2" fill="var(--color-leaf-pale)" />
    </svg>
  );
}
