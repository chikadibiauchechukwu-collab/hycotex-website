/**
 * Static side-elevation drawing of the pump. It is the always-present base layer of the viewport:
 * it reserves the space (no layout shift), shows while the 3D chunk loads, and stays if WebGL
 * is unavailable.
 */
export function PumpLoadingFallback({ loading = false, unavailable = false }: { loading?: boolean; unavailable?: boolean }) {
  const steel = '#b9c3d0';
  return (
    <div className="relative h-full w-full">
      <svg viewBox="0 0 520 300" className="h-full w-full" fill="none" role="img" aria-label="Side elevation drawing of a base-mounted centrifugal pump and electric motor">
        {/* base */}
        <rect x="30" y="246" width="460" height="14" fill="#1b2129" stroke={steel} strokeOpacity="0.45" />
        <rect x="30" y="260" width="460" height="10" fill="#0d1218" stroke={steel} strokeOpacity="0.28" />
        {/* motor */}
        <rect x="300" y="112" width="170" height="112" rx="8" fill="#1E2A38" stroke={steel} strokeOpacity="0.5" />
        {Array.from({ length: 11 }, (_, i) => (
          <line key={i} x1={316 + i * 14} y1="112" x2={316 + i * 14} y2="224" stroke={steel} strokeOpacity="0.2" />
        ))}
        <rect x="330" y="96" width="46" height="16" fill="#1b2129" stroke={steel} strokeOpacity="0.45" />
        <rect x="318" y="224" width="130" height="22" fill="#1b2129" stroke={steel} strokeOpacity="0.45" />
        {/* coupling guard */}
        <path d="M232 168 v-34 a30 30 0 0 1 30 -30 h36 v64 z" fill="#FF791F" fillOpacity="0.92" stroke="#FF791F" />
        <rect x="232" y="168" width="66" height="78" fill="#E8620C" fillOpacity="0.92" />
        {/* bearing housing + shaft */}
        <rect x="150" y="146" width="84" height="44" fill="#0A4FC4" stroke={steel} strokeOpacity="0.5" />
        <rect x="170" y="190" width="40" height="56" fill="#1b2129" stroke={steel} strokeOpacity="0.4" />
        <rect x="110" y="162" width="190" height="12" fill={steel} fillOpacity="0.75" />
        {/* volute */}
        <circle cx="96" cy="168" r="62" fill="#0A4FC4" stroke={steel} strokeOpacity="0.55" strokeWidth="2" />
        <circle cx="96" cy="168" r="40" fill="#0A3578" stroke={steel} strokeOpacity="0.4" />
        <circle cx="96" cy="168" r="14" fill={steel} fillOpacity="0.6" />
        {/* discharge */}
        <rect x="78" y="86" width="36" height="28" fill="#0A4FC4" stroke={steel} strokeOpacity="0.5" />
        <rect x="68" y="76" width="56" height="12" fill="#cfd6df" stroke={steel} strokeOpacity="0.5" />
        {/* suction */}
        <rect x="22" y="152" width="14" height="32" fill="#0A4FC4" stroke={steel} strokeOpacity="0.5" />
        <rect x="34" y="160" width="26" height="16" fill="#cfd6df" stroke={steel} strokeOpacity="0.4" />
        {/* centre line */}
        <line x1="10" y1="168" x2="505" y2="168" stroke="#2F86FF" strokeOpacity="0.28" strokeDasharray="8 6" />
      </svg>
      {(loading || unavailable) && (
        <div className="absolute inset-x-0 bottom-3 flex justify-center">
          <span className="rounded-sm border border-white/10 bg-graphite-950/80 px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-charcoal-200 backdrop-blur">
            {loading ? (
              <>
                <span className="mr-2 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-teal-500 align-middle" />
                Loading 3D assembly
              </>
            ) : (
              '3D view unavailable on this device'
            )}
          </span>
        </div>
      )}
    </div>
  );
}
