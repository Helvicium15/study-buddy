// Plan creation flow — also serves as Plan tab (overview).

function PlanScreen({ state, actions, navigate }) {
  const { blocks, subjects } = state;
  const [confirmId, setConfirmId] = React.useState(null);
  const subjectMap = Object.fromEntries(subjects.map(s => [s.id, s]));
  const sortDoneLast = (arr) => [...arr].sort((a, b) => {
    if (a.status === 'done' && b.status !== 'done') return 1;
    if (a.status !== 'done' && b.status === 'done') return -1;
    return 0;
  });
  const grouped = {
    Heute: sortDoneLast(blocks.filter(b => !b.time.startsWith('morgen'))),
    Morgen: sortDoneLast(blocks.filter(b => b.time.startsWith('morgen'))),
  };
  return (
    <div className="sb-page sb-page-anim-enter sb-scroll" style={{ overflow: 'auto' }}>
      <div style={{ padding: '14px 18px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="sb-title" style={{ fontSize: 28 }}>Plan</div>
        <div
          onClick={() => navigate('plan-create')}
          style={{
            display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 700,
            padding: '6px 12px', border: '1.5px solid #1a1a1a',
            borderRadius: '4px 12px 4px 12px', background: '#ff6b35', color: '#fafaf5',
            cursor: 'pointer', boxShadow: '2px 2px 0 #1a1a1a',
          }}
        >{sbIcon.plus(14)} Neu</div>
      </div>

      {/* Subject overview */}
      <div style={{ padding: '4px 14px 6px', display: 'flex', gap: 8, overflowX: 'auto' }} className="sb-scroll">
        {subjects.map((s, i) => (
          <div key={s.id} className="sb-fade-up" style={{
            flexShrink: 0, padding: '8px 10px', minWidth: 110,
            border: '1.5px solid #1a1a1a', borderRadius: '4px 12px 4px 12px',
            background: s.color, animationDelay: `${0.05 * i}s`,
          }}>
            <div style={{ fontSize: 12, fontWeight: 700 }}>{s.name}</div>
            <div style={{ fontSize: 9, opacity: 0.6, marginTop: 1 }}>
              {s.deadline ? `in ${s.deadline} Tagen` : 'kein Termin'}
            </div>
            <div style={{ marginTop: 4 }}>
              <SbProgressBar value={s.prep} height={5}/>
            </div>
          </div>
        ))}
      </div>

      {/* Grouped blocks */}
      {Object.entries(grouped).map(([label, items]) => (
        <div key={label} style={{ padding: '10px 14px 0' }}>
          <div className="sb-caps" style={{ marginBottom: 6 }}>{label}</div>
          {items.length === 0 ? (
            <div style={{ fontSize: 12, opacity: 0.5, fontStyle: 'italic', padding: '6px 4px' }}>
              Nichts geplant.
            </div>
          ) : items.map((b, i) => {
            const sub = subjectMap[b.subject];
            const isConfirm = confirmId === b.id;
            return (
              <div key={b.id} className="sb-fade-up" style={{
                display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6,
                border: `1.5px solid ${isConfirm ? '#ff6b35' : '#1a1a1a'}`,
                borderRadius: '4px 10px 4px 10px',
                background: isConfirm ? '#fff0eb' : b.status === 'done' ? '#fafaf5' : '#fafaf5',
                opacity: b.status === 'done' ? 0.55 : 1,
                animationDelay: `${0.04 * i}s`,
                overflow: 'hidden',
                transition: 'background 0.2s, border-color 0.2s',
              }}>
                {/* Left color strip */}
                <div style={{ width: 4, alignSelf: 'stretch', background: sub?.color, flexShrink: 0 }}/>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0, padding: '8px 4px 8px 0' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, textDecoration: b.status === 'done' ? 'line-through' : 'none' }}>{b.topic}</div>
                  <div style={{ fontSize: 9, opacity: 0.6, marginTop: 1 }}>{sub?.name} · {b.time} · {b.duration} min</div>
                </div>

                {/* Delete zone */}
                {isConfirm ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 0, flexShrink: 0 }}>
                    <div
                      onClick={() => { actions.deleteBlock(b.id); setConfirmId(null); }}
                      style={{
                        padding: '10px 14px', background: '#ff6b35', color: '#fafaf5',
                        fontSize: 11, fontWeight: 700, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: 4,
                      }}
                    >
                      {sbIcon.trash(13)} Löschen
                    </div>
                    <div
                      onClick={() => setConfirmId(null)}
                      style={{
                        padding: '10px 10px', background: '#1a1a1a', color: '#fafaf5',
                        fontSize: 11, cursor: 'pointer',
                      }}
                    >
                      {sbIcon.close(13)}
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => setConfirmId(b.id)}
                    style={{ padding: '10px 12px', cursor: 'pointer', color: '#1a1a1a', opacity: 0.35, flexShrink: 0, transition: 'opacity 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.opacity = 1}
                    onMouseLeave={e => e.currentTarget.style.opacity = 0.35}
                  >
                    {sbIcon.trash(15)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
      <div style={{ height: 14 }}/>
    </div>
  );
}

// Plan creation modal
function PlanCreateScreen({ state, actions, navigate }) {
  const [subject, setSubject] = React.useState(state.subjects[0].id);
  const [topic, setTopic] = React.useState('');
  const [duration, setDuration] = React.useState(45);
  const [when, setWhen] = React.useState('Heute 13:30');
  const canSubmit = topic.trim().length > 0;

  const submit = () => {
    if (!canSubmit) return;
    actions.addBlock({ subject, topic: topic.trim(), duration, time: when });
    navigate('home');
  };

  return (
    <div className="sb-page sb-modal-enter">
      <div style={{
        padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10,
        borderBottom: '1px dashed #1a1a1a4d',
      }}>
        <div style={{ cursor: 'pointer', padding: 4 }} onClick={() => navigate('home')}>
          {sbIcon.close(20)}
        </div>
        <div style={{ flex: 1, fontSize: 18, fontFamily: 'Caveat, cursive', fontWeight: 700 }}>
          Neuer Lernblock
        </div>
      </div>

      <div className="sb-scroll" style={{ flex: 1, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 14, overflow: 'auto' }}>
        {/* subject */}
        <div className="sb-fade-up">
          <div className="sb-caps" style={{ marginBottom: 5 }}>Fach</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {state.subjects.map(s => (
              <div
                key={s.id}
                className={'sb-chip' + (subject === s.id ? ' on' : '')}
                onClick={() => setSubject(s.id)}
              >{s.name}</div>
            ))}
          </div>
        </div>

        {/* topic */}
        <div className="sb-fade-up" style={{ animationDelay: '0.05s' }}>
          <div className="sb-caps" style={{ marginBottom: 5 }}>Thema</div>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="z.B. Bayes-Theorem üben"
            style={{
              width: '100%', boxSizing: 'border-box',
              padding: '10px 12px', fontSize: 14, fontFamily: 'Kalam, cursive',
              border: '1.5px solid #1a1a1a', borderRadius: '4px 12px 4px 12px',
              background: '#fff59d', outline: 'none', color: '#1a1a1a',
            }}
            autoFocus
          />
        </div>

        {/* duration */}
        <div className="sb-fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="sb-caps" style={{ marginBottom: 5 }}>Dauer</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {[15, 30, 45, 60, 90].map(d => (
              <div
                key={d}
                onClick={() => setDuration(d)}
                style={{
                  flex: 1, textAlign: 'center', padding: '8px 0', fontSize: 13, fontWeight: 700,
                  border: '1.5px solid #1a1a1a',
                  borderRadius: '4px 10px 4px 10px',
                  background: duration === d ? '#ff6b35' : '#fafaf5',
                  color: duration === d ? '#fafaf5' : '#1a1a1a',
                  cursor: 'pointer',
                  transition: 'background 0.18s, color 0.18s, transform 0.12s',
                  transform: duration === d ? 'scale(1.04)' : 'scale(1)',
                  boxShadow: duration === d ? '2px 2px 0 #1a1a1a' : 'none',
                }}
              >{d}m</div>
            ))}
          </div>
        </div>

        {/* when */}
        <div className="sb-fade-up" style={{ animationDelay: '0.15s' }}>
          <div className="sb-caps" style={{ marginBottom: 5 }}>Wann</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['Jetzt', 'Heute 13:30', 'Heute 17:00', 'Morgen 10:00'].map(w => (
              <div
                key={w}
                className={'sb-chip' + (when === w ? ' on' : '')}
                onClick={() => setWhen(w)}
              >{w}</div>
            ))}
          </div>
        </div>

        {/* preview */}
        <div className="sb-fade-up" style={{
          marginTop: 4, padding: '10px 12px',
          background: canSubmit ? '#fff59d' : '#fafaf5',
          border: '1.5px dashed #1a1a1a99',
          borderRadius: '4px 12px 4px 12px',
          fontSize: 12,
          animationDelay: '0.2s',
          transition: 'background 0.3s',
        }}>
          {canSubmit ? (
            <span><b>{topic}</b> · {duration} min · {when}</span>
          ) : (
            <span style={{ opacity: 0.5, fontStyle: 'italic' }}>Tippe das Thema ein, dann erscheint hier die Zusammenfassung.</span>
          )}
        </div>

        <div style={{ flex: 1 }}/>
        <button className="sb-btn accent sb-fade-up" onClick={submit} disabled={!canSubmit} style={{ animationDelay: '0.25s' }}>
          ✓ Anlegen
        </button>
      </div>
    </div>
  );
}

Object.assign(window, { PlanScreen, PlanCreateScreen });
