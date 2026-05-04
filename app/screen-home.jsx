// Home screen — daily blocks, streak, deadline progress, animated.

function HomeScreen({ state, actions, navigate }) {
  const { streak, weekGoalH, blocks, subjects } = state;
  const todayLabel = (() => {
    const d = new Date();
    const days = ['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
    const months = ['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
    return `${days[d.getDay()]}, ${d.getDate()}. ${months[d.getMonth()]}`;
  })();
  const subjectMap = Object.fromEntries(subjects.map(s => [s.id, s]));
  const todoBlocks = blocks.filter(b => b.status !== 'done');
  const doneBlocks = blocks.filter(b => b.status === 'done');
  const nextDeadline = subjects.filter(s => s.deadline != null).sort((a, b) => a.deadline - b.deadline)[0];
  const weekHours = state.weekHours.reduce((a, b) => a + b, 0);

  const [undoId, setUndoId] = React.useState(null);
  const undoTimer = React.useRef(null);
  const [confirmId, setConfirmId] = React.useState(null);

  const completeWithUndo = (blockId) => {
    actions.completeBlock(blockId, 3);
    setUndoId(blockId);
    setConfirmId(null);
    clearTimeout(undoTimer.current);
    undoTimer.current = setTimeout(() => setUndoId(null), 5000);
  };

  const handleUndo = () => {
    actions.uncompleteBlock(undoId);
    setUndoId(null);
    clearTimeout(undoTimer.current);
  };

  React.useEffect(() => () => clearTimeout(undoTimer.current), []);

  return (
    <div className="sb-page sb-page-anim-enter" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div className="sb-scroll" style={{ flex: 1, overflow: 'auto' }}>

        {/* Header */}
        <div style={{ padding: '14px 18px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div className="sb-caps" style={{ fontSize: 11 }}>{todayLabel}</div>
            <div className="sb-title" style={{ fontSize: 30, marginTop: 2 }}>Moin, {state.user.name}</div>
          </div>
          <div onClick={() => navigate('profile')} style={{ cursor: 'pointer' }}>
            <SbCircle size={36} fill="#fff59d" seed={5}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{state.user.avatar}</span>
            </SbCircle>
          </div>
        </div>

        {/* Streak + week */}
        <div style={{ padding: '8px 14px 0', display: 'flex', gap: 10 }}>
          <div className="sb-card sb-fade-up" style={{ flex: 1, padding: '10px 12px', background: '#ffd4c2' }}>
            <div className="sb-caps">Streak</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
              <div className="sb-title" style={{ fontSize: 32 }}>
                <SbCountUp to={streak}/>
              </div>
              <span className="sb-flicker" style={{ fontSize: 22 }}>🔥</span>
            </div>
            <div style={{ fontSize: 10, opacity: 0.6 }}>Tage in Folge</div>
          </div>
          <div className="sb-card sb-fade-up" style={{ flex: 1, padding: '10px 12px', background: '#fff59d', animationDelay: '0.05s' }}>
            <div className="sb-caps">Woche</div>
            <div className="sb-title" style={{ fontSize: 32, marginTop: 2 }}>
              <SbCountUp to={weekHours} format={(v) => v.toFixed(1) + 'h'}/>
            </div>
            <div style={{ fontSize: 10, opacity: 0.6 }}>von {weekGoalH}h Ziel</div>
          </div>
        </div>

        {/* Today list header */}
        <div style={{ padding: '18px 18px 6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="sb-caps" style={{ fontSize: 11 }}>
            Heute · {todoBlocks.length} {todoBlocks.length === 1 ? 'Block offen' : 'Blöcke offen'}
          </div>
          {doneBlocks.length > 0 && (
            <div style={{ fontSize: 10, opacity: 0.5 }}>{doneBlocks.length} erledigt ✓</div>
          )}
        </div>

        {/* All-done celebration */}
        {todoBlocks.length === 0 && blocks.length > 0 && (
          <div className="sb-card sb-fade-up" style={{
            margin: '0 14px 8px', padding: '14px',
            background: '#b8e6c1', textAlign: 'center',
          }}>
            <div style={{ fontSize: 28 }}>🎉</div>
            <div className="sb-title" style={{ fontSize: 20, marginTop: 4 }}>Alles erledigt!</div>
            <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>Starke Arbeit heute, {state.user.name}!</div>
          </div>
        )}

        {/* Block cards */}
        <div style={{ padding: '0 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {blocks.map((b, i) => {
            const sub = subjectMap[b.subject];
            const isNext = b.status === 'next';
            const isDone = b.status === 'done';
            const isConfirm = confirmId === b.id;
            return (
              <div
                key={b.id}
                className={'sb-fade-up' + (isConfirm ? '' : ' sb-tappable')}
                onClick={() => { if (!isDone && !isConfirm) navigate('session-ready', { blockId: b.id }); }}
                style={{
                  display: 'flex', alignItems: 'center',
                  border: `1.5px solid ${isConfirm ? '#ff6b35' : '#1a1a1a'}`,
                  borderRadius: '4px 12px 4px 12px',
                  background: isConfirm ? '#fff0eb' : isNext ? sub?.color || '#b8e6c1' : '#fafaf5',
                  opacity: isDone && !isConfirm ? 0.5 : 1,
                  boxShadow: isNext && !isConfirm ? '2px 3px 0 #1a1a1a' : 'none',
                  animationDelay: `${0.06 * i + 0.1}s`,
                  transition: 'background 0.2s, border-color 0.2s, opacity 0.3s',
                  overflow: 'hidden',
                }}
              >
                {/* Checkbox */}
                <div style={{ padding: '10px 0 10px 12px', flexShrink: 0 }}>
                  <SbCheckbox
                    checked={isDone}
                    onChange={(v) => {
                      if (v && !isDone) completeWithUndo(b.id);
                      if (!v && isDone) {
                        actions.uncompleteBlock(b.id);
                        if (undoId === b.id) { setUndoId(null); clearTimeout(undoTimer.current); }
                      }
                    }}
                  />
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0, padding: '10px 8px 10px 10px' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, textDecoration: isDone ? 'line-through' : 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {b.topic}
                  </div>
                  <div style={{ fontSize: 10, opacity: 0.65, marginTop: 1, display: 'flex', gap: 6 }}>
                    <span>{sub?.name}</span>
                    <span>·</span>
                    <span>{b.time}</span>
                    <span>·</span>
                    <span>{b.duration} min</span>
                  </div>
                </div>

                {/* Right side: confirm delete OR normal indicators + trash */}
                {isConfirm ? (
                  <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                    <div
                      onClick={() => { actions.deleteBlock(b.id); setConfirmId(null); }}
                      style={{ padding: '10px 14px', background: '#ff6b35', color: '#fafaf5', fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                    >
                      {sbIcon.trash(13)} Löschen
                    </div>
                    <div
                      onClick={() => setConfirmId(null)}
                      style={{ padding: '10px 10px', background: '#1a1a1a', color: '#fafaf5', cursor: 'pointer' }}
                    >
                      {sbIcon.close(13)}
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
                    {isNext && (
                      <div style={{ fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', paddingRight: 4 }}>
                        ▶ los
                      </div>
                    )}
                    {isDone && b.moodAfter != null && (
                      <div style={{ fontSize: 18, opacity: 0.8 }}>
                        {['😵','😐','🙂','😊','🤩'][b.moodAfter] || '🙂'}
                      </div>
                    )}
                    <div
                      onClick={(e) => { e.stopPropagation(); setConfirmId(b.id); }}
                      style={{ padding: '10px 12px', cursor: 'pointer', color: '#1a1a1a', opacity: 0.25, flexShrink: 0, transition: 'opacity 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.opacity = 0.8}
                      onMouseLeave={e => e.currentTarget.style.opacity = 0.25}
                    >
                      {sbIcon.trash(14)}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add block button */}
        <div style={{ padding: '8px 14px 4px' }}>
          <div
            onClick={() => navigate('plan-create')}
            className="sb-fade-up"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '11px 16px',
              border: '1.8px dashed #1a1a1a99',
              borderRadius: '6px 16px 6px 16px / 16px 6px 16px 6px',
              cursor: 'pointer',
              background: 'transparent',
              transition: 'background 0.18s, border-color 0.18s',
              animationDelay: '0.35s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#fff0eb'; e.currentTarget.style.borderColor = '#ff6b35'; e.currentTarget.style.borderStyle = 'solid'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = '#1a1a1a99'; e.currentTarget.style.borderStyle = 'dashed'; }}
          >
            <div style={{
              width: 26, height: 26,
              background: '#ff6b35',
              border: '1.5px solid #1a1a1a',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '1.5px 1.5px 0 #1a1a1a',
            }}>
              {sbIcon.plus(14)}
            </div>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#1a1a1a', opacity: 0.7 }}>
              Neuer Lernblock
            </span>
          </div>
        </div>

        {/* Next deadline */}
        {nextDeadline && (
          <div style={{ padding: '14px 14px 8px' }}>
            <div className="sb-card sb-fade-up" style={{
              padding: '10px 12px', background: 'transparent',
              borderStyle: 'dashed', animationDelay: '0.4s',
            }}>
              <div className="sb-caps">Nächste Deadline</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 2 }}>
                <div className="sb-title" style={{ fontSize: 20 }}>{nextDeadline.name}-Klausur</div>
                <div style={{ fontSize: 11, opacity: 0.7 }}>in {nextDeadline.deadline} Tagen</div>
              </div>
              <div style={{ marginTop: 6 }}>
                <SbProgressBar value={nextDeadline.prep}/>
              </div>
              <div style={{ fontSize: 10, opacity: 0.6, marginTop: 4 }}>
                <SbCountUp to={Math.round(nextDeadline.prep * 100)}/>% vorbereitet
              </div>
            </div>
          </div>
        )}

        <div style={{ height: 12 }}/>
      </div>

      {/* Undo toast — stays pinned at bottom, outside scroll area */}
      {undoId && (
        <div style={{ padding: '4px 14px 8px', flexShrink: 0 }}>
          <div
            className="sb-fade-up"
            style={{
              background: '#1a1a1a', color: '#fafaf5',
              padding: '10px 14px',
              borderRadius: '4px 14px 4px 14px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              boxShadow: '3px 4px 0 rgba(0,0,0,0.25)',
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 700 }}>✓ Block abgehakt</span>
            <span
              onClick={(e) => { e.stopPropagation(); handleUndo(); }}
              style={{
                fontSize: 12, fontWeight: 700, color: '#fff59d',
                cursor: 'pointer', padding: '3px 10px',
                border: '1px solid #fff59d55', borderRadius: 20,
              }}
            >
              Rückgängig
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { HomeScreen });
