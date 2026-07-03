// Branded Knotty Points currency logo/coin component
export default function KnottyPointsCoin({ size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <circle cx="20" cy="20" r="20" fill="url(#coinGrad)" />
      <circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeDasharray="3 2" />
      {/* Knot symbol */}
      <text x="20" y="25" textAnchor="middle" fontSize="16" fill="white" fontFamily="Georgia, serif" fontWeight="300">✦</text>
      {/* Shine */}
      <ellipse cx="14" cy="13" rx="5" ry="3" fill="rgba(255,255,255,0.25)" transform="rotate(-20 14 13)" />
      <defs>
        <radialGradient id="coinGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#E8C97A" />
          <stop offset="50%" stopColor="#C9A87C" />
          <stop offset="100%" stopColor="#A07840" />
        </radialGradient>
      </defs>
    </svg>
  );
}