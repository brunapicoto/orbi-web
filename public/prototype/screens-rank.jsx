// ORBI — rankings by type of plan.
// After a plan, you don't give stars: you say how it felt (loved it / it was fine /
// not for me), then compare it head-to-head with past plans of the same type.
// Your list per type becomes your score (0–10). Your score counts, anonymously,
// toward the network score — which only shows once 3 people who were there ranked it.
// You rank experiences, never people.

const { useState: useRS } = React;

// Starboard icon — a small constellation: four stars joined by lines.
// Thin outline in nav (like the other tab icons), stars get filled when active (stroke ≥ 2).
const IcStarboard = ({ size = 24, color = 'currentColor', stroke = 1.6 }) => {
  const star = (cx, cy, r) => {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 4;
      const rr = i % 2 === 0 ? r : r * 0.38;
      pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
    }
    return <polygon points={pts.join(' ')} fill={stroke >= 2 ? color : 'none'} stroke={color} strokeWidth={stroke * 0.8} strokeLinejoin="round" />;
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ display: 'block', flexShrink: 0 }}>
      <path d="M4.5 18L10 11.5L15.5 14.5L19.5 5" stroke={color} strokeWidth={stroke * 0.8} strokeLinecap="round" />
      {star(4.5, 18, 3)}
      {star(10, 11.5, 2.7)}
      {star(15.5, 14.5, 2.5)}
      {star(19.5, 5, 3.8)}
    </svg>
  );
};

const RANK_BUCKETS = [
  { id: 'loved', label: 'loved it',    hi: 10,  lo: 6.8 },
  { id: 'fine',  label: 'it was fine', hi: 6.7, lo: 3.4 },
  { id: 'meh',   label: 'not for me',  hi: 3.3, lo: 0.5 },
];

// Seed: your past plans, already ranked best → worst within each type.
const seedRankings = () => ({
  dinner: [
    { id: 'k1', name: 'Via Carota', hood: 'West Village', bucket: 'loved', img: 'table3' },
    { id: 'k2', name: 'Don Angie', hood: 'West Village', bucket: 'loved', img: 'pasta' },
    { id: 'k3', name: 'Misi', hood: 'Williamsburg', bucket: 'loved', img: 'group3' },
    { id: 'k4', name: 'Le Crocodile', hood: 'Williamsburg', bucket: 'loved', img: 'candle' },
    { id: 'k5', name: 'Claud', hood: 'East Village', bucket: 'fine', img: 'wine' },
    { id: 'k6', name: 'Wildair', hood: 'Lower East Side', bucket: 'fine', img: 'bistro' },
    { id: 'k7', name: 'Sunday roast at The Shed', hood: 'Fort Greene', bucket: 'meh', img: 'table4' },
  ],
  drinks: [
    { id: 'k8', name: 'Attaboy', hood: 'Lower East Side', bucket: 'loved', img: 'bar' },
    { id: 'k9', name: 'Bar Pisellino', hood: 'West Village', bucket: 'loved', img: 'cocktail' },
    { id: 'k10', name: 'Banter Bar', hood: 'Williamsburg', bucket: 'fine', img: 'pub' },
  ],
  run: [
    { id: 'k11', name: 'McCarren run club', hood: 'Greenpoint', bucket: 'loved', img: 'run' },
    { id: 'k12', name: 'Hudson River run', hood: 'Pier 45', bucket: 'fine', img: 'park' },
  ],
  culture: [{ id: 'k13', name: 'A visit to the Met', hood: 'Upper East Side', bucket: 'loved', img: 'group7' }],
  coffee: [
    { id: 'k14', name: 'Sey Coffee', hood: 'Bushwick', bucket: 'loved', img: 'coffee' },
    { id: 'k15', name: 'Devoción', hood: 'Williamsburg', bucket: 'fine', img: 'brunch' },
  ],
  wellness: [{ id: 'k16', name: 'Sauna at Bathhouse', hood: 'Williamsburg', bucket: 'loved', img: 'candle' }],
});

// Score from position: spread each bucket's items evenly across its range.
function scoreList(list) {
  return list.map(it => {
    const b = RANK_BUCKETS.find(x => x.id === it.bucket);
    const same = list.filter(x => x.bucket === it.bucket);
    const i = same.indexOf(it);
    // Use the top ~75% of the bucket so neighbouring buckets never touch.
    const s = same.length === 1 ? b.hi - 0.3 : b.hi - (b.hi - b.lo) * 0.75 * (i / (same.length - 1));
    return { ...it, score: Math.round(s * 10) / 10 };
  });
}
const bucketColor = (t, b) => b === 'loved' ? t.terracotta : b === 'fine' ? t.inkSoft : t.inkFaint;

function ScoreBubble({ t, score, bucket, size = 40 }) {
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', border: `2px solid ${bucketColor(t, bucket)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontFamily: ORBI_TYPE.mono, fontSize: size * 0.32, fontWeight: 500, color: bucketColor(t, bucket) }}>
      {score.toFixed(1)}
    </div>
  );
}

// ─── The ranking flow: bucket → head-to-head comparisons → placed ───────
// item: { id, name, hood, img (url or ORBI_IMAGES key) } · kind: event type
function RankFlow({ t, item, kind, state, setState, onDone }) {
  const rankings = state.rankings || seedRankings();
  // Re-ranking: take the item out first so it's never compared with itself.
  const list = (rankings[kind] || []).filter(x => x.id !== item.id);
  const [bucket, setBucket] = useRS(null);
  const [lo, setLo] = useRS(0);
  const [hi, setHi] = useRS(0);
  const [placed, setPlaced] = useRS(null);
  const imgOf = (x) => ORBI_IMAGES[x.img] || x.img;
  const kindLabel = ORBI_KIND(kind).label;

  const inBucket = bucket ? list.filter(x => x.bucket === bucket) : [];
  const better = bucket ? list.filter(x => RANK_BUCKETS.findIndex(b => b.id === x.bucket) < RANK_BUCKETS.findIndex(b => b.id === bucket)).length : 0;

  const place = (pos) => {
    const entry = { id: item.id, name: item.name, hood: item.hood, img: item.img, bucket };
    const next = [...list.filter(x => x.id !== item.id)];
    next.splice(better + pos, 0, entry);
    const scored = scoreList(next);
    const me = scored.find(x => x.id === item.id);
    setState(x => ({ ...x, rankings: { ...(x.rankings || seedRankings()), [kind]: next } }));
    setPlaced({ rank: scored.indexOf(me) + 1, of: scored.length, score: me.score });
    onDone && onDone(me.score);
  };
  const pickBucket = (b) => {
    setBucket(b);
    const n = list.filter(x => x.bucket === b).length;
    setLo(0); setHi(n);
    if (n === 0) setTimeout(() => placeAt(b, 0), 0);
  };
  // placeAt is needed when the bucket was just set (state not flushed yet)
  const placeAt = (b, pos) => {
    const betterN = list.filter(x => RANK_BUCKETS.findIndex(z => z.id === x.bucket) < RANK_BUCKETS.findIndex(z => z.id === b)).length;
    const entry = { id: item.id, name: item.name, hood: item.hood, img: item.img, bucket: b };
    const next = [...list.filter(x => x.id !== item.id)];
    next.splice(betterN + pos, 0, entry);
    const scored = scoreList(next);
    const me = scored.find(x => x.id === item.id);
    setState(x => ({ ...x, rankings: { ...(x.rankings || seedRankings()), [kind]: next } }));
    setPlaced({ rank: scored.indexOf(me) + 1, of: scored.length, score: me.score });
    onDone && onDone(me.score);
  };
  const answer = (newIsBetter) => {
    const mid = Math.floor((lo + hi) / 2);
    const nlo = newIsBetter ? lo : mid + 1;
    const nhi = newIsBetter ? mid : hi;
    if (nlo >= nhi) return place(nlo);
    setLo(nlo); setHi(nhi);
  };

  const card = (x, onClick, tag) => (
    <button onClick={onClick} style={{ flex: 1, minWidth: 0, background: t.paper, border: `1px solid ${t.divider}`, borderRadius: 18, padding: 8, cursor: 'pointer', color: t.ink, textAlign: 'left' }}>
      <div style={{ height: 110, borderRadius: 12, background: `${t.surface} url(${imgOf(x)}) center/cover` }} />
      <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, color: t.ember, marginTop: 8 }}>{tag}</div>
      <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 19, lineHeight: 1.05, marginTop: 2 }}>{x.name.toLowerCase()}</div>
      <div style={{ fontSize: 11, color: t.inkMuted, marginTop: 2, marginBottom: 4 }}>{x.hood.toLowerCase()}</div>
    </button>
  );

  if (placed) {
    const top = scoreList((state.rankings || rankings)[kind] || []).slice(0, 5);
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <ScoreBubble t={t} score={placed.score} bucket={bucket} size={58} />
          <div>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 24, lineHeight: 1 }}>#{placed.rank} of {placed.of} {kindLabel === 'dinner' ? 'dinners' : `${kindLabel} plans`}</div>
            <div style={{ fontSize: 12, color: t.inkMuted, marginTop: 4 }}>on your starboard · counts anonymously toward the network score</div>
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          {top.map((x, i) => (
            <div key={x.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderTop: `1px solid ${t.hairline}`, fontWeight: x.id === item.id ? 600 : 400 }}>
              <span style={{ width: 18, fontFamily: ORBI_TYPE.mono, fontSize: 11, color: t.inkMuted }}>{i + 1}</span>
              <span style={{ flex: 1, fontSize: 13.5, color: x.id === item.id ? t.terracotta : t.ink }}>{x.name}</span>
              <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 12, color: bucketColor(t, x.bucket) }}>{x.score.toFixed(1)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!bucket) {
    return (
      <div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22 }}>how was it?</div>
        <div style={{ display: 'flex', gap: 7, marginTop: 12 }}>
          {RANK_BUCKETS.map(b => (
            <button key={b.id} onClick={() => pickBucket(b.id)} style={{ flex: 1, padding: '14px 4px', borderRadius: 14, border: `1px solid ${t.divider}`, background: t.bg, color: t.ink, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 14, height: 14, borderRadius: '50%', background: bucketColor(t, b.id) }} />
              <span style={{ fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 500 }}>{b.label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const mid = Math.floor((lo + hi) / 2);
  const other = inBucket[mid];
  if (!other) return null;
  const left = Math.max(1, Math.ceil(Math.log2(hi - lo + 1)));
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22 }}>which did you like more?</div>
        <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, color: t.inkMuted }}>~{left} left</span>
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 12, alignItems: 'stretch' }}>
        {card(item, () => answer(true), 'this plan')}
        <div style={{ alignSelf: 'center', fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 18, color: t.inkMuted }}>or</div>
        {card(other, () => answer(false), `your #${list.indexOf(other) + 1} ${kindLabel}`)}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 12 }}>
        <button onClick={() => place(mid)} style={{ background: 'none', border: 'none', color: t.inkSoft, fontFamily: ORBI_TYPE.sans, fontSize: 13, cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: 3 }}>too close to call</button>
        <button onClick={() => { setBucket(null); }} style={{ background: 'none', border: 'none', color: t.inkMuted, fontFamily: ORBI_TYPE.sans, fontSize: 13, cursor: 'pointer' }}>undo</button>
      </div>
    </div>
  );
}

// ─── Rankings screen: mine vs network, per type ─────────────────────────
function RankingsScreen({ t, nav, state, setState }) {
  const rankings = state.rankings || seedRankings();
  const kinds = ORBI_KINDS.filter(k => (rankings[k.id] || []).length || (window.ORBI_PLACES || []).some(p => p.kind === k.id));
  const [kind, setKind] = useRS(state.rankKind || 'dinner');
  const [view, setView] = useRS('mine');
  const mine = scoreList(rankings[kind] || []);
  const net = (window.ORBI_PLACES || []).filter(p => p.kind === kind && !p.activity)
    .map(p => ({ ...p, n: p.ratings.length, score: Math.round(p.ratings.reduce((s, x) => s + x, 0) / p.ratings.length * 20) / 10 }))
    .sort((a, b) => (b.n >= 3) - (a.n >= 3) || b.score - a.score);

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, display: 'flex', flexDirection: 'column' }}>
      <DiscoverHeader t={t} nav={nav} />
      {(() => {
        const ev = state.pastEvents[0];
        if (((state.memory || {})[ev.id] || {}).rankDone) return null;
        return (
          <button onClick={() => nav('rate')} style={{ margin: '14px 20px 0', display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 14, border: 'none', background: t.terracotta, color: ORBI_ON, cursor: 'pointer', textAlign: 'left' }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: `url(${ev.photos[0]}) center/cover`, flexShrink: 0 }} />
            <div style={{ flex: 1, fontSize: 13 }}><b>1 to rank</b> · how was {ev.restaurant}?</div>
            <IcChevR size={16} />
          </button>
        );
      })()}
      <div style={{ padding: '14px 20px 0' }}>
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', color: t.terracotta, marginBottom: 4 }}>★ your starboard</div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 38, lineHeight: 1, letterSpacing: -0.6 }}>your best {ORBI_KIND(kind).label === 'dinner' ? 'dinners' : ORBI_KIND(kind).label}.</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 14 }}>
          {[['mine', 'my starboard'], ['net', 'my network']].map(([id, l]) => (
            <button key={id} onClick={() => setView(id)} style={{ flex: 1, padding: 9, borderRadius: 999, border: 'none', background: view === id ? t.ink : t.surface, color: view === id ? t.paper : t.inkSoft, fontFamily: ORBI_TYPE.sans, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>{l}</button>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 7, overflowX: 'auto', padding: '12px 20px 4px', scrollbarWidth: 'none', flexShrink: 0 }}>
        {kinds.map(k => { const K = window[k.icon] || IcSeatF; const on = k.id === kind; return (
          <button key={k.id} onClick={() => setKind(k.id)} style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 999, border: `1px solid ${on ? t.terracotta : t.divider}`, background: on ? t.terracotta : t.paper, color: on ? ORBI_ON : t.inkSoft, fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 500, cursor: 'pointer' }}>
            <K size={13} stroke={1.8} color={on ? ORBI_ON : t.terracotta} />{k.label} <span style={{ opacity: 0.6, fontFamily: ORBI_TYPE.mono, fontSize: 10.5 }}>{(rankings[k.id] || []).length}</span>
          </button>
        ); })}
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 20px 130px', scrollbarWidth: 'none' }}>
        {view === 'mine' ? (
          mine.length === 0 ? <div style={{ fontSize: 13, color: t.inkSoft, padding: '24px 0' }}>nothing ranked yet. after your next {ORBI_KIND(kind).label} plan, orbi asks how it was.</div>
          : mine.map((x, i) => (
            <div key={x.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: `1px solid ${t.hairline}` }}>
              <span style={{ width: 22, fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 20, color: t.inkMuted }}>{i + 1}</span>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: `${t.surface} url(${ORBI_IMAGES[x.img] || x.img}) center/cover`, flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14.5, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{x.name}</div>
                <div style={{ fontSize: 12, color: t.inkMuted }}>{x.hood} · {RANK_BUCKETS.find(b => b.id === x.bucket).label}</div>
              </div>
              <ScoreBubble t={t} score={x.score} bucket={x.bucket} />
            </div>
          ))
        ) : (
          <>
            <div style={{ fontSize: 12, color: t.inkMuted, lineHeight: 1.5, margin: '6px 0 4px' }}>from people one step from you who were there. every ranking counts once. nothing shows until 3 people have ranked it. never who went.</div>
            {net.map((p, i) => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: `1px solid ${t.hairline}`, opacity: p.n >= 3 ? 1 : 0.55 }}>
                <span style={{ width: 22, fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 20, color: t.inkMuted }}>{p.n >= 3 ? i + 1 : '–'}</span>
                <div style={{ width: 46, height: 46, borderRadius: 12, background: `${t.surface} url(${ORBI_IMAGES[p.img]}) center/cover`, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14.5, fontWeight: 500 }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: t.inkMuted }}>{p.hood} · {p.n} rankings</div>
                </div>
                {p.n >= 3 ? <ScoreBubble t={t} score={p.score} bucket={p.score >= 6.8 ? 'loved' : p.score >= 3.4 ? 'fine' : 'meh'} />
                  : <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, color: t.inkMuted, textAlign: 'right' }}>needs<br/>3</span>}
              </div>
            ))}
            {net.length === 0 && <div style={{ fontSize: 13, color: t.inkSoft, padding: '24px 0' }}>no {ORBI_KIND(kind).label} plans ranked in your network yet.</div>}
          </>
        )}
      </div>
    </div>
  );
}

// Small entry card for Explore: your #1 per type.
function RankingsTeaser({ t, nav, state, setState }) {
  const r = state.rankings || seedRankings();
  const top = scoreList(r.dinner || [])[0];
  return (
    <button onClick={() => { setState(x => ({ ...x, from: x.screen })); nav('rankings'); }} style={{ margin: '10px 18px 0', width: 'calc(100% - 36px)', display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', borderRadius: 16, border: `1px solid ${t.divider}`, background: 'transparent', color: t.ink, cursor: 'pointer', textAlign: 'left' }}>
      <IcStarboard size={20} color={t.terracotta} stroke={1.8} />
      <div style={{ flex: 1, fontSize: 13 }}>
        <span style={{ fontWeight: 600 }}>your starboard</span>
        <span style={{ color: t.inkMuted }}>{top ? ` · #1 dinner: ${top.name}` : ''}</span>
      </div>
      <IcChevR size={16} color={t.inkMuted} />
    </button>
  );
}

Object.assign(window, { IcStarboard, RankFlow, RankingsScreen, RankingsTeaser, seedRankings, scoreList, ScoreBubble, RANK_BUCKETS });
