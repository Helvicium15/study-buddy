// Session flow — Ready check → Timer → Done.

function SessionReadyScreen({ state, navigate, params }) {
  const block = state.blocks.find(b => b.id === params.blockId) || state.blocks.find(b => b.status === 'next') || state.blocks[0];
  const sub = state.subjects.find(s => s.id === block.subject);
  const [checks, setChecks] = React.useState([false, false, false]);
  const items = [
    { i: '📱', t: 'Stummschaltung an' },
    { i: '🎯', t: `1 Ziel: ${block.topic}` },
    { i: '☕', t: 'Getränk & Snack bereit' },
  ];
  const allReady = checks.every(Boolean);

  return (
    <div className="sb-page sb-page-anim-enter" style={{ background: sub?.color || '#fafaf5' }}>
      <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center' }}>
        <div onClick={() => navigate('home')} style={{ cursor: 'pointer', padding: 4 }}>
          {sbIcon.back(20)}
        </div>
      </div>
      <div style={{ flex: 1, padding: '0 22px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="sb-caps sb-fade-up" style={{ fontSize: 11 }}>Bereit?</div>
        <div className="sb-title sb-fade-up" style={{ fontSize: 42, marginTop: 4, animationDelay: '0.05s' }}>
          {block.topic}
        </div>
        <div className="sb-fade-up" style={{ fontSize: 14, opacity: 0.7, marginTop: 4, animationDelay: '0.1s' }}>
          {sub?.name} · {block.duration} min fokussierte Arbeit
        </div>

        <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {items.map((c, i) => (
            <div
              key={i}
              className="sb-fade-up sb-tappable"
              onClick={() => setChecks(cs => cs.map((v, j) => j === i ? !v : v))}
              style={{
                display: 'flex', gap: 10, alignItems: 'center',
                padding: '10px 12px',
                border: '1.5px solid #1a1a1a',
                borderRadius: '4px 12px 4px 12px',
                background: checks[i] ? '#fafaf5' : 'rgba(250,250,245,0.6)',
                animationDelay: `${0.15 + 0.06 * i}s`,
                transition: 'background 0.3s',
              }}
            >
              <span style={{ fontSize: 20 }}>{c.i}</span>
              <span style={{ fontSize: 13, flex: 1 }}>{c.t}</span>
              <SbCheckbox checked={checks[i]} onChange={() => setChecks(cs => cs.map((v, j) => j === i ? !v : v))} size={18}/>
            </div>
          ))}
        </div>
      </div>
      <div style={{ padding: '14px 18px' }}>
        <button
          className="sb-btn accent"
          onClick={() => navigate('session-timer', { blockId: block.id })}
          style={{ width: '100%', fontSize: 16, padding: '12px', opacity: allReady ? 1 : 0.85 }}
        >
          {allReady ? '▶ Los geht\'s' : 'Trotzdem starten →'}
        </button>
      </div>
    </div>
  );
}

function SessionTimerScreen({ state, actions, navigate, params }) {
  const block = state.blocks.find(b => b.id === params.blockId) || state.blocks.find(b => b.status === 'next') || state.blocks[0];
  const sub = state.subjects.find(s => s.id === block.subject);
  const total = block.duration * 60;
  const [seconds, setSeconds] = React.useState(total);
  const [running, setRunning] = React.useState(true);

  React.useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds(s => {
        if (s <= 1) {
          clearInterval(id);
          setTimeout(() => navigate('session-done', { blockId: block.id }), 400);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  const prog = (total - seconds) / total;

  // Demo speed-up button: skip ahead 60s
  const skipMin = () => setSeconds(s => Math.max(1, s - 60));

  return (
    <div className="sb-page sb-page-anim-enter" style={{ background: '#1a1a1a', color: '#fafaf5' }}>
      <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center' }}>
        <div onClick={() => navigate('home')} style={{ cursor: 'pointer', padding: 4, color: '#fafaf5' }}>
          {sbIcon.back(20)}
        </div>
        <div style={{ flex: 1, textAlign: 'center', fontFamily: 'Caveat, cursive', fontSize: 20, fontWeight: 700 }}>
          {block.topic}
        </div>
        <div style={{ width: 28 }}/>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: 16 }}>
        <div style={{ fontSize: 11, opacity: 0.5, letterSpacing: 1.5, fontWeight: 700, color: sub?.color }}>
          FOKUS · {sub?.name?.toUpperCase()}
        </div>
        <div className="sb-timer-pulse" style={{ position: 'relative', margin: '20px 0' }}>
          <svg width="240" height="240" viewBox="0 0 240 240">
            <circle cx="120" cy="120" r="104" fill="none" stroke="#fafaf5" strokeOpacity="0.18" strokeWidth="5"/>
            <circle
              cx="120" cy="120" r="104" fill="none" stroke="#ff6b35" strokeWidth="6"
              strokeDasharray={`${2 * Math.PI * 104 * prog} ${2 * Math.PI * 104}`}
              strokeLinecap="round" transform="rotate(-90 120 120)"
              style={{ transition: 'stroke-dasharray 0.95s linear' }}
            />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div className="sb-title" style={{ fontSize: 70, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{mins}:{secs}</div>
            <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4, height: 16 }}>
              {running ? (
                <>läuft<span className="sb-dot"></span><span className="sb-dot"></span><span className="sb-dot"></span></>
              ) : 'pausiert'}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 18, marginTop: 18, alignItems: 'center' }}>
          <div onClick={skipMin} style={{ cursor: 'pointer', opacity: 0.85 }}>
            <SbCircle size={48} stroke="#fafaf5" seed={3} style={{ color: '#fafaf5' }}>
              <span style={{ fontSize: 11, fontWeight: 700 }}>−1m</span>
            </SbCircle>
          </div>
          <div onClick={() => setRunning(r => !r)} style={{ cursor: 'pointer' }}>
            <SbCircle size={56} stroke="#fafaf5" seed={1} style={{ color: '#fafaf5' }}>
              {running ? sbIcon.pause(22) : sbIcon.play(22)}
            </SbCircle>
          </div>
          <div onClick={() => navigate('session-done', { blockId: block.id })} style={{ cursor: 'pointer' }}>
            <SbCircle size={68} fill="#ff6b35" stroke="#fafaf5" seed={2} style={{ color: '#fafaf5' }}>
              {sbIcon.check(26)}
            </SbCircle>
          </div>
        </div>
        <div style={{ marginTop: 20, fontSize: 11, opacity: 0.6, fontStyle: 'italic' }}>
          Tippe ✓ um früher zu beenden
        </div>
      </div>
    </div>
  );
}

function SessionDoneScreen({ state, actions, navigate, params }) {
  const block = state.blocks.find(b => b.id === params.blockId) || state.blocks[0];
  const sub = state.subjects.find(s => s.id === block.subject);
  const [mood, setMood] = React.useState(null);
  const [saved, setSaved] = React.useState(false);

  // Mark complete on mount (only once)
  React.useEffect(() => {
    if (block.status !== 'done') {
      actions.completeBlock(block.id, 3);
    }
  }, []);

  const saveMoodAndGo = (target, targetParams = {}) => {
    if (mood != null && !saved) {
      actions.completeBlock(block.id, mood);
      setSaved(true);
    }
    navigate(target, targetParams);
  };

  const finish = (target) => saveMoodAndGo(target);

  const goNextBlock = () => {
    const next = state.blocks.find(b => b.id !== block.id && b.status !== 'done');
    if (next) saveMoodAndGo('session-ready', { blockId: next.id });
    else saveMoodAndGo('home');
  };

  const hasNextBlock = state.blocks.some(b => b.id !== block.id && b.status !== 'done');

  const oldPrep = sub?.prep || 0;
  const newPrep = Math.min(1, oldPrep + 0.04);

  return (
    <div className="sb-page sb-page-anim-enter">
      <SbConfetti/>
      <div style={{ flex: 1, padding: '24px 20px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'hidden' }}>
        <div className="sb-tick-grow" style={{ fontSize: 52 }}>🎉</div>
        <div className="sb-title sb-fade-up" style={{ fontSize: 42, lineHeight: 1, marginTop: 4, textAlign: 'center', animationDelay: '0.1s' }}>
          Block fertig!
        </div>
        <div className="sb-fade-up" style={{ fontSize: 13, opacity: 0.7, marginTop: 4, animationDelay: '0.15s' }}>
          {block.topic} · {block.duration} min · +{Math.round(block.duration * 0.7)} XP
        </div>

        {sub && (
          <div className="sb-fade-up" style={{
            marginTop: 18, padding: '14px 16px',
            border: '2px solid #1a1a1a',
            borderRadius: '6px 16px 6px 16px',
            background: sub.color,
            width: '100%', textAlign: 'center', animationDelay: '0.2s',
          }}>
            <div className="sb-caps">{sub.name}-Fortschritt</div>
            <div className="sb-title" style={{ fontSize: 30, lineHeight: 1, marginTop: 4 }}>
              {Math.round(oldPrep * 100)}% → <SbCountUp to={Math.round(newPrep * 100)}/>%
            </div>
            <div style={{ marginTop: 8 }}>
              <SbProgressBar value={newPrep}/>
            </div>
          </div>
        )}

        <div className="sb-fade-up" style={{ marginTop: 20, fontSize: 12, opacity: 0.6, textAlign: 'center', animationDelay: '0.3s' }}>
          Wie lief's? <i>(eine kurze Reflexion hilft beim Merken)</i>
        </div>
        <div className="sb-fade-up" style={{ display: 'flex', gap: 10, marginTop: 10, animationDelay: '0.35s' }}>
          {['😵', '😐', '🙂', '😊', '🤩'].map((e, i) => (
            <div
              key={i}
              onClick={() => setMood(i)}
              style={{
                fontSize: 30, cursor: 'pointer',
                width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
                borderRadius: '50%',
                opacity: mood === null || mood === i ? 1 : 0.35,
                border: mood === i ? '2px solid #1a1a1a' : '2px solid transparent',
                background: mood === i ? '#fff59d' : 'transparent',
                transition: 'all 0.2s',
                transform: mood === i ? 'scale(1.15)' : 'scale(1)',
              }}
            >{e}</div>
          ))}
        </div>

        <div style={{ flex: 1 }}/>
      </div>
      <div style={{ padding: '14px 16px', display: 'flex', gap: 8 }}>
        <button className="sb-btn ghost" onClick={() => finish('home')} style={{ flex: 1 }}>
          Zum Home
        </button>
        <button className="sb-btn accent" onClick={goNextBlock} style={{ flex: 1 }}>
          {hasNextBlock ? 'Nächster Block →' : 'Zum Plan →'}
        </button>
      </div>
    </div>
  );
}

Object.assign(window, { SessionReadyScreen, SessionTimerScreen, SessionDoneScreen });
