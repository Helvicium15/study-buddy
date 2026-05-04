// Global app state — subjects, study blocks, sessions, streak, mood log.
// Persisted to localStorage. Single source of truth used across screens.

const SB_STORAGE_KEY = 'studybuddy_v1';

const SB_DEFAULT_STATE = {
  user: { name: 'Lena', avatar: 'L' },
  streak: 12,
  xp: 420,
  weekGoalH: 12,
  subjects: [
    { id: 'stat',  name: 'Statistik',   color: '#ffd4c2', deadline: 11, prep: 0.68, totalH: 12.5 },
    { id: 'bwl',   name: 'BWL',         color: '#fff59d', deadline: 24, prep: 0.42, totalH: 6 },
    { id: 'eng',   name: 'Englisch',    color: '#9ec5e8', deadline: null, prep: 0.85, totalH: 4 },
    { id: 'info',  name: 'Informatik',  color: '#b8e6c1', deadline: 18, prep: 0.31, totalH: 3.5 },
  ],
  blocks: [
    { id: 'b1', subject: 'stat', topic: 'Kapitel 4 — Verteilungen', time: '09:00', duration: 45, status: 'done', moodAfter: 4 },
    { id: 'b2', subject: 'stat', topic: 'Bayes-Theorem üben',       time: '13:30', duration: 45, status: 'next' },
    { id: 'b3', subject: 'eng',  topic: 'Karteikarten — Vocab',     time: '17:00', duration: 20, status: 'todo' },
    { id: 'b4', subject: 'bwl',  topic: 'Marketing-Mix lesen',      time: 'morgen 10:00', duration: 60, status: 'todo' },
  ],
  weekHours: [1.2, 2.1, 0.8, 2.7, 1.7, 0.4, 0],
  heatmap: (() => {
    const out = [];
    for (let i = 0; i < 35; i++) {
      const wd = i % 7;
      const base = wd === 5 ? 0.15 : wd === 6 ? 0.05 : 0.55;
      const wobble = ((i * 17) % 11) / 11;
      out.push(Math.max(0, Math.min(1, base + (wobble - 0.5) * 0.6)));
    }
    out[24] = 0.85;
    return out;
  })(),
  todayIndex: 24,
  todayLabel: 'Donnerstag, 18. Apr',
};

function loadState() {
  try {
    const raw = localStorage.getItem(SB_STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(SB_DEFAULT_STATE));
    const parsed = JSON.parse(raw);
    return { ...SB_DEFAULT_STATE, ...parsed };
  } catch (e) {
    return JSON.parse(JSON.stringify(SB_DEFAULT_STATE));
  }
}

function saveState(s) {
  try { localStorage.setItem(SB_STORAGE_KEY, JSON.stringify(s)); } catch (e) {}
}

function useStudyBuddyState() {
  const [state, setState] = React.useState(loadState);
  React.useEffect(() => { saveState(state); }, [state]);

  const actions = React.useMemo(() => ({
    reset: () => setState(JSON.parse(JSON.stringify(SB_DEFAULT_STATE))),

    addBlock: (block) => setState(s => ({
      ...s,
      blocks: [...s.blocks, { id: 'b' + Date.now(), status: 'todo', ...block }],
    })),

    completeBlock: (id, mood) => setState(s => {
      const block = s.blocks.find(b => b.id === id);
      if (!block) return s;
      const wasAlreadyDone = block.status === 'done';
      const blocks = s.blocks.map(b =>
        b.id === id ? { ...b, status: 'done', moodAfter: mood } : b
      );
      // Only update stats if not already done (prevents double-counting XP)
      if (wasAlreadyDone) return { ...s, blocks };
      const subjects = s.subjects.map(sub =>
        sub.id === block.subject
          ? { ...sub, prep: Math.min(1, sub.prep + 0.04), totalH: sub.totalH + block.duration / 60 }
          : sub
      );
      const xp = s.xp + Math.round(block.duration * 0.7);
      const wd = new Date().getDay();
      const idx = wd === 0 ? 6 : wd - 1;
      const weekHours = s.weekHours.map((h, i) => i === idx ? h + block.duration / 60 : h);
      return { ...s, blocks, subjects, xp, weekHours };
    }),

    uncompleteBlock: (id) => setState(s => {
      const block = s.blocks.find(b => b.id === id);
      if (!block || block.status !== 'done') return s;
      const blocks = s.blocks.map(b =>
        b.id === id ? { ...b, status: 'todo', moodAfter: undefined } : b
      );
      const subjects = s.subjects.map(sub =>
        sub.id === block.subject
          ? { ...sub, prep: Math.max(0, sub.prep - 0.04), totalH: Math.max(0, sub.totalH - block.duration / 60) }
          : sub
      );
      const xp = Math.max(0, s.xp - Math.round(block.duration * 0.7));
      const wd = new Date().getDay();
      const idx = wd === 0 ? 6 : wd - 1;
      const weekHours = s.weekHours.map((h, i) => i === idx ? Math.max(0, h - block.duration / 60) : h);
      return { ...s, blocks, subjects, xp, weekHours };
    }),

    setNextBlock: (id) => setState(s => ({
      ...s,
      blocks: s.blocks.map(b => ({
        ...b,
        status: b.status === 'done' ? 'done' : (b.id === id ? 'next' : 'todo'),
      })),
    })),

    deleteBlock: (id) => setState(s => ({ ...s, blocks: s.blocks.filter(b => b.id !== id) })),
  }), []);

  return [state, actions, setState];
}

Object.assign(window, { useStudyBuddyState, SB_DEFAULT_STATE });
