// Shared UI primitives for the live app — phone shell, tab bar, sketch helpers.
// Builds on the lo-fi sketchy aesthetic (Kalam/Caveat, irregular borders, paper bg).

const sbIcon = {
  home: (s = 22) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-4v-6h-8v6H4a1 1 0 01-1-1z"/>
    </svg>
  ),
  cal: (s = 22) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <rect x="3.5" y="5.5" width="17" height="15" rx="2"/>
      <path d="M3.5 10h17M8 3.5v4M16 3.5v4"/>
    </svg>
  ),
  chart: (s = 22) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M3.5 20h17M7 17v-6M12 17V8M17 17v-9"/>
    </svg>
  ),
  user: (s = 22) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="8" r="4"/>
      <path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>
    </svg>
  ),
  plus: (s = 22) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <path d="M12 5v14M5 12h14"/>
    </svg>
  ),
  back: (s = 22) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 5l-7 7 7 7"/>
    </svg>
  ),
  close: (s = 22) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M6 6l12 12M18 6L6 18"/>
    </svg>
  ),
  play: (s = 22) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>
  ),
  pause: (s = 22) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="4" width="4.4" height="16" rx="0.6"/><rect x="13.6" y="4" width="4.4" height="16" rx="0.6"/>
    </svg>
  ),
  check: (s = 22) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12l5 5 11-13"/>
    </svg>
  ),
  bell: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 16V11a6 6 0 0112 0v5l2 2H4l2-2zM10 21a2 2 0 004 0"/>
    </svg>
  ),
  fire: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="#ff6b35" stroke="#1a1a1a" strokeWidth="1.4" strokeLinejoin="round">
      <path d="M12 3c2 3 5 5 5 9a5 5 0 01-10 0c0-2 1-3 2-4-1 3 1 4 2 3-1-3 0-5 1-8z"/>
    </svg>
  ),
  next: (s = 16) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 5l7 7-7 7"/>
    </svg>
  ),
  trash: (s = 16) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>
    </svg>
  ),
};

// Sketchy circle that wraps content
function SbCircle({ size = 40, fill = 'transparent', stroke = '#1a1a1a', sw = 2, seed = 1, style = {}, children }) {
  const rnd = (i) => ((seed * 137 + i * 311) % 100) / 100 * 2 - 1;
  const r = size / 2 - 3;
  const cx = size / 2, cy = size / 2;
  const points = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rr = r + rnd(i) * 1.2;
    points.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  const path = points.map((p, i) => (i === 0 ? `M ${p[0]} ${p[1]}` : `Q ${points[(i-1+8)%8][0]} ${points[(i-1+8)%8][1]}, ${p[0]} ${p[1]}`)).join(' ') + ' Z';
  return (
    <div style={{ position: 'relative', width: size, height: size, ...style }}>
      <svg width={size} height={size} style={{ position: 'absolute', inset: 0 }}>
        <path d={path} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round"/>
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
    </div>
  );
}

// Tab bar with animated active indicator
function SbTabBar({ active, onSelect }) {
  const items = [
    { id: 'home', l: 'Home', i: sbIcon.home },
    { id: 'plan', l: 'Plan', i: sbIcon.cal },
    { id: 'stats', l: 'Stats', i: sbIcon.chart },
    { id: 'profile', l: 'Profil', i: sbIcon.user },
  ];
  const idx = items.findIndex(it => it.id === active);
  return (
    <div className="sb-tabbar">
      <div className="sb-tabbar-indicator" style={{ left: `calc(${(idx / 4) * 100}% + ${100/8}% - 18px)` }}/>
      {items.map((it, i) => (
        <div
          key={it.id}
          className={'sb-tab ' + (active === it.id ? 'on' : '')}
          onClick={() => onSelect(it.id)}
        >
          <div className="sb-tab-icon">{it.i(22)}</div>
          <div className="sb-tab-label">{it.l}</div>
        </div>
      ))}
    </div>
  );
}

// Hand-drawn checkbox with animated tick
function SbCheckbox({ checked, onChange, size = 20 }) {
  return (
    <div
      onClick={(e) => { e.stopPropagation(); onChange && onChange(!checked); }}
      style={{
        width: size, height: size, borderRadius: 4,
        border: '1.8px solid #1a1a1a',
        background: checked ? '#1a1a1a' : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, cursor: 'pointer',
        transition: 'background 0.25s',
        position: 'relative',
      }}
    >
      <svg width={size - 4} height={size - 4} viewBox="0 0 16 16" style={{ position: 'absolute' }}>
        <path
          d="M3 8.5L7 12.5L13 4.5"
          stroke="#fafaf5"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray="20"
          strokeDashoffset={checked ? 0 : 20}
          style={{ transition: 'stroke-dashoffset 0.35s ease 0.05s' }}
        />
      </svg>
    </div>
  );
}

// Hand-drawn progress bar with smooth fill
function SbProgressBar({ value, color = '#ff6b35', height = 8 }) {
  return (
    <div style={{
      height, border: '1.5px solid #1a1a1a',
      borderRadius: '3px 8px 3px 8px', overflow: 'hidden',
      background: 'rgba(26,26,26,0.06)',
    }}>
      <div style={{
        width: `${value * 100}%`, height: '100%', background: color,
        transition: 'width 0.8s cubic-bezier(0.2, 0.8, 0.2, 1)',
      }}/>
    </div>
  );
}

// Animated number — counts up on mount/value change
function SbCountUp({ to, duration = 700, format = (v) => Math.round(v) }) {
  const [v, setV] = React.useState(0);
  React.useEffect(() => {
    let raf, start;
    const from = 0;
    const tick = (t) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setV(from + (to - from) * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, duration]);
  return <>{format(v)}</>;
}

// Confetti burst — 18 paper-piece shapes flying out
function SbConfetti() {
  const pieces = React.useMemo(() => Array.from({ length: 22 }, (_, i) => ({
    id: i,
    angle: (i / 22) * Math.PI * 2 + (Math.random() - 0.5) * 0.5,
    dist: 80 + Math.random() * 80,
    rot: Math.random() * 720 - 360,
    color: ['#ff6b35','#fff59d','#b8e6c1','#9ec5e8','#d4c5e8','#ffd4c2'][i % 6],
    delay: Math.random() * 100,
    shape: i % 3,
  })), []);
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {pieces.map(p => {
        const dx = Math.cos(p.angle) * p.dist;
        const dy = Math.sin(p.angle) * p.dist - 30;
        return (
          <div key={p.id} className="sb-confetti-piece" style={{
            '--dx': `${dx}px`, '--dy': `${dy}px`, '--rot': `${p.rot}deg`,
            background: p.color, animationDelay: `${p.delay}ms`,
            borderRadius: p.shape === 0 ? 1 : p.shape === 1 ? 50 : 1,
            width: p.shape === 1 ? 8 : 10,
            height: p.shape === 1 ? 8 : 6,
          }}/>
        );
      })}
    </div>
  );
}

Object.assign(window, {
  sbIcon, SbCircle, SbTabBar, SbCheckbox,
  SbProgressBar, SbCountUp, SbConfetti,
});
