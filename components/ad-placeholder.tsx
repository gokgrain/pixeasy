export function AdPlaceholder({ label, enabled = false }: { label: string; enabled?: boolean }) {
  return enabled ? <aside className="ad" aria-label={label}>{label}</aside> : null;
}
