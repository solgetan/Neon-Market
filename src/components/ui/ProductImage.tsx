// Генеративный SVG-плейсхолдер для товара, когда нет картинки.
// Детерминированно выбирает неоновую палитру по seed из названия товара.
const palettes = [
  ['#a855f7', '#ec4899'], // фиолет → розовый
  ['#22d3ee', '#a855f7'], // циан → фиолет
  ['#ec4899', '#f59e0b'], // розовый → янтарь
  ['#8b5cf6', '#22d3ee'], // виолет → циан
  ['#c026d3', '#8b5cf6'], // фуксия → виолет
  ['#34d399', '#22d3ee'], // мята → циан
];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function ProductImage({
  seed,
  label,
  className = '',
}: {
  seed: string;
  label?: string;
  className?: string;
}) {
  const [c1, c2] = palettes[hash(seed) % palettes.length];
  const angle = hash(seed) % 360;
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <svg viewBox="0 0 400 300" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`g-${hash(seed)}`} x1="0%" y1="0%" x2="100%" y2="100%" gradientTransform={`rotate(${angle} 0.5 0.5)`}>
            <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
            <stop offset="100%" stopColor={c2} stopOpacity="0.5" />
          </linearGradient>
          <radialGradient id={`r-${hash(seed)}`} cx="30%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#0f172a" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.7" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill={`url(#g-${hash(seed)})`} />
        {/* Сетка */}
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="300" stroke="#0f172a" strokeOpacity="0.15" strokeWidth="1" />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 40} x2="400" y2={i * 40} stroke="#0f172a" strokeOpacity="0.15" strokeWidth="1" />
        ))}
        <rect width="400" height="300" fill={`url(#r-${hash(seed)})`} />
        {/* Декоративные круги */}
        <circle cx="80" cy="80" r="50" fill="#ffffff" fillOpacity="0.08" />
        <circle cx="320" cy="220" r="70" fill="#ffffff" fillOpacity="0.06" />
        {label && (
          <text x="200" y="160" textAnchor="middle" fill="#ffffff" fillOpacity="0.9" fontSize="22" fontWeight="700" fontFamily="system-ui, sans-serif">
            {label.length > 22 ? label.slice(0, 22) + '…' : label}
          </text>
        )}
      </svg>
    </div>
  );
}
