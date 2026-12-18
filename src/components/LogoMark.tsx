export function LogoMark({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#1d4e89" />
      <path d="M15 24L32 15.5L49 24L32 32.5L15 24Z" fill="#ffffff" />
      <path d="M21 30.5V42C21 45 26 47.5 32 47.5C38 47.5 43 45 43 42V30.5L32 36L21 30.5Z" fill="#dce9f8" />
      <rect x="46.5" y="24" width="3.2" height="12.5" rx="1.6" fill="#e0632b" />
      <circle cx="48.1" cy="39.5" r="3.8" fill="#e0632b" />
    </svg>
  )
}
