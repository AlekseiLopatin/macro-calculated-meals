export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#141210" />
      <circle cx="16" cy="16" r="9" fill="none" stroke="#d4a44b" strokeWidth="3.4" />
    </svg>
  );
}
