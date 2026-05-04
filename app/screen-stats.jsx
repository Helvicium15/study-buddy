// Stats + Profile screens.

function StatsScreen({ state, navigate }) {
  const days = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  const weekMax = Math.max(...state.weekHours, 0.5);
  const weekTotal = state.weekHours.reduce((a, b) => a + b, 0);

  // Today's weekday index (Mon=0 … Sun=6)
  const todayDayIdx = (() => { const d = new Date().getDay(); return d === 0 ? 6 : d - 1; })();

  // 14-day data from heatmap indices 11–24 (today = index 24 → slot 13 in slice)
  const twoWeeks = state.heatmap.slice(11, 25).map(v => +(v * 3).toFixed(2));
  const twoWeeksMax = Math.max(...twoWeeks, 0.5);
  const activeDays14 = twoWeeks.filter(h => h > 0.15).length;
  const avg14 = activeDays14 > 0 ? twoWeeks.reduce((a, b) => a + b, 0) / activeDays14 : 0;
  const totalHAll = state.subjects.reduce((a, s) => a + s.totalH, 0);

  return (
    <div className="sb-page sb-page-anim-enter sb-scroll" style={{ overflow: 'auto' }}>

      {/* Header */}
      <div style={{ padding: '14px 18px 6px' }}>
        <div className="sb-caps">Fortschritt</div>
        <div className="sb-title" style={{ fontSize: 28, marginTop: 2 }}>Deine Lern-Daten</div>
      </div>

      {/* Diese Woche */}
      <div style={{ padding: '6px 14px 0' }}>
        <div className="sb-card sb-fade-up" style={{ padding: '12px 14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div className="sb-caps">Diese Woche</div>
            <div className="sb-title" style={{ fontSize: 22 }}>
              <SbCountUp to={weekTotal} format={(v) => v.toFixed(1)}/>h
              <span style={{ fontSize: 13, opacity: 0.5, marginLeft: 4 }}>/ {state.weekGoalH}h</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 5, alignItems: 'flex-end', height: 80, marginTop: 10, padding: '0 2px' }}>
            {days.map((d, i) => {
              const pct = (state.weekHours[i] / weekMax) * 100;
              const isToday = i === todayDayIdx;
              return (
                <div key={d} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <div
                    className="sb-bar-grow"
                    style={{
                      width: '100%', height: Math.max(pct, 4) + '%',
                      background: isToday ? '#ff6b35' : '#ffd4c2',
                      border: '1.5px solid #1a1a1a',
                      borderRadius: '3px 6px 3px 6px',
                      animationDelay: `${0.06 * i}s`,
                    }}
                  />
                  <div style={{ fontSize: 10, fontWeight: isToday ? 700 : 400 }}>{d}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Letzte 14 Tage */}
      <div style={{ padding: '10px 14px 0' }}>
        <div className="sb-card sb-fade-up" style={{ padding: '12px 14px', animationDelay: '0.08s' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
            <div className="sb-caps">Letzte 14 Tage</div>
            <div style={{ fontSize: 11, opacity: 0.65 }}>{activeDays14} aktive Tage</div>
          </div>

          {/* 14-bar chart */}
          <div style={{ display: 'flex', gap: 3, alignItems: 'flex-end', height: 80 }}>
            {twoWeeks.map((h, i) => {
              const pct = (h / twoWeeksMax) * 100;
              const isToday = i === 13;
              const isCurrentWeek = i >= 7;
              return (
                <div
                  key={i}
                  className="sb-bar-grow"
                  style={{
                    flex: 1, height: Math.max(pct, 4) + '%',
                    background: isToday ? '#ff6b35' : isCurrentWeek ? '#ffd4c2' : '#ffe8d9',
                    border: '1.2px solid #1a1a1a',
                    borderRadius: '2px 5px 2px 5px',
                    animationDelay: `${0.025 * i + 0.08}s`,
                  }}
                />
              );
            })}
          </div>

          {/* Period labels */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, paddingTop: 5, borderTop: '1px dashed #1a1a1a26' }}>
            <span style={{ fontSize: 9, opacity: 0.5, fontStyle: 'italic' }}>vor 2 Wochen</span>
            <span style={{ fontSize: 9, opacity: 0.5, fontStyle: 'italic' }}>vor 1 Woche</span>
            <span style={{ fontSize: 9, fontWeight: 700, color: '#ff6b35' }}>heute</span>
          </div>

          {/* Summary stats row */}
          <div style={{ display: 'flex', marginTop: 12, paddingTop: 10, borderTop: '1.5px solid #1a1a1a' }}>
            {[
              { v: avg14.toFixed(1) + 'h', l: 'Schnitt/Tag' },
              { v: <>{state.streak} 🔥</>, l: 'Streak' },
              { v: totalHAll.toFixed(0) + 'h', l: 'Gesamt' },
            ].map((s, i) => (
              <div key={i} style={{
                flex: 1, textAlign: 'center',
                borderLeft: i > 0 ? '1px solid #1a1a1a22' : 'none',
                padding: '0 4px',
              }}>
                <div className="sb-title" style={{ fontSize: 22, lineHeight: 1 }}>{s.v}</div>
                <div className="sb-caps" style={{ fontSize: 9, marginTop: 3, opacity: 0.6 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Nach Fach */}
      <div style={{ padding: '12px 14px 0' }}>
        <div className="sb-caps" style={{ padding: '0 2px 8px' }}>Nach Fach</div>
        {state.subjects.map((s, i) => (
          <div key={s.id} className="sb-fade-up" style={{
            marginBottom: 8, padding: '10px 12px',
            border: '1.5px solid #1a1a1a',
            borderRadius: '4px 12px 4px 12px',
            background: '#fafaf5',
            animationDelay: `${0.05 * i + 0.18}s`,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 14, height: 14,
                  background: s.color,
                  border: '1.5px solid #1a1a1a',
                  borderRadius: '2px 5px 2px 5px',
                  flexShrink: 0,
                }}/>
                <span style={{ fontWeight: 700, fontSize: 14, fontFamily: 'Caveat, cursive' }}>{s.name}</span>
              </div>
              <span style={{ fontSize: 11, opacity: 0.6 }}>
                {s.totalH.toFixed(1)}h · <SbCountUp to={Math.round(s.prep * 100)}/>%
              </span>
            </div>
            <SbProgressBar value={s.prep}/>
          </div>
        ))}
      </div>

      <div style={{ height: 14 }}/>
    </div>
  );
}

function ProfileScreen({ state, actions, navigate }) {
  const totalBlocks = state.blocks.filter(b => b.status === 'done').length;
  return (
    <div className="sb-page sb-page-anim-enter sb-scroll" style={{ overflow: 'auto' }}>
      <div style={{ padding: '20px 18px 12px', textAlign: 'center' }}>
        <div className="sb-fade-up" style={{ display: 'inline-block' }}>
          <SbCircle size={86} fill="#fff59d" seed={9}>
            <span style={{ fontSize: 40, fontFamily: 'Caveat, cursive', fontWeight: 700 }}>{state.user.avatar}</span>
          </SbCircle>
        </div>
        <div className="sb-title sb-fade-up" style={{ fontSize: 30, marginTop: 8, animationDelay: '0.05s' }}>{state.user.name}</div>
        <div className="sb-fade-up" style={{ fontSize: 12, opacity: 0.6, animationDelay: '0.1s' }}>Wirtschaftsinformatik · 4. Sem.</div>
      </div>

      <div style={{ padding: '4px 14px', display: 'flex', gap: 8 }}>
        {[
          { l: 'Streak', v: <><SbCountUp to={state.streak}/> 🔥</>, c: '#ffd4c2' },
          { l: 'XP', v: <SbCountUp to={state.xp}/>, c: '#fff59d' },
          { l: 'Blöcke', v: <SbCountUp to={totalBlocks}/>, c: '#b8e6c1' },
        ].map((s, i) => (
          <div key={s.l} className="sb-fade-up" style={{
            flex: 1, padding: '10px 8px',
            border: '1.5px solid #1a1a1a', borderRadius: '4px 12px 4px 12px',
            background: s.c, textAlign: 'center', animationDelay: `${0.05 * i}s`,
          }}>
            <div className="sb-title" style={{ fontSize: 22, lineHeight: 1 }}>{s.v}</div>
            <div style={{ fontSize: 9, opacity: 0.6, marginTop: 2 }}>{s.l}</div>
          </div>
        ))}
      </div>

      <div style={{ padding: '14px 14px 0' }}>
        <div className="sb-caps" style={{ marginBottom: 6 }}>Einstellungen</div>
        {[
          { l: 'Wochenziel', v: state.weekGoalH + 'h' },
          { l: 'Erinnerungen', v: 'an' },
          { l: 'Sprache', v: 'Deutsch' },
          { l: 'Theme', v: 'Hell' },
        ].map((row, i) => (
          <div key={row.l} className="sb-fade-up" style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '10px 12px', marginBottom: 6,
            border: '1.5px solid #1a1a1a',
            borderRadius: '4px 10px 4px 10px',
            background: '#fafaf5', animationDelay: `${0.04 * i}s`,
          }}>
            <span style={{ fontSize: 13 }}>{row.l}</span>
            <span style={{ fontSize: 12, opacity: 0.65 }}>{row.v} ›</span>
          </div>
        ))}

        <div className="sb-fade-up" style={{ marginTop: 14 }}>
          <button
            className="sb-btn ghost"
            style={{ width: '100%', fontSize: 13 }}
            onClick={() => {
              if (confirm('Wirklich alle Daten zurücksetzen?')) {
                actions.reset();
                navigate('home');
              }
            }}
          >
            Daten zurücksetzen
          </button>
        </div>
      </div>
      <div style={{ height: 14 }}/>
    </div>
  );
}

Object.assign(window, { StatsScreen, ProfileScreen });
