// ORBI — Discover: Calendar, Explore and Map.
// "Pick a day, find something to do" · "Explore whatever you're into" ·
// "See what's happening nearby". Same palette, type and voice as the rest of ORBI.
// The mystery rule holds: we show how many people are interested, never who.

const { useState: useDS, useMemo: useDM } = React;

// ─── extra icons ────────────────────────────────────────────────────────
const IcMap      = (p) => <I {...p}><path d="M9 4L3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4z"/><path d="M9 4v14M15 6v14"/></I>;
const IcStar     = (p) => <I {...p}><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5z"/></I>;
const IcStarF    = (p) => <I {...p} fill><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5z"/></I>;
const IcSliders  = (p) => <I {...p}><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></I>;
const IcNavigate = (p) => <I {...p}><path d="M20 4L4 11l7 2 2 7 7-16z"/></I>;
const IcLocate   = (p) => <I {...p}><circle cx="12" cy="12" r="3.5"/><circle cx="12" cy="12" r="7.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22"/></I>;
const IcSpark    = (p) => <I {...p}><path d="M12 4v4M12 16v4M4 12h4M16 12h4M6.5 6.5l2.5 2.5M15 15l2.5 2.5M17.5 6.5L15 9M9 15l-2.5 2.5"/></I>;

// ─── calendar data helpers ──────────────────────────────────────────────
const ORBI_WEEK = [
  { dow: 'Mon', day: 11, long: 'Monday' },
  { dow: 'Tue', day: 12, long: 'Tuesday' },
  { dow: 'Wed', day: 13, long: 'Wednesday' },
  { dow: 'Thu', day: 14, long: 'Thursday' },
  { dow: 'Fri', day: 15, long: 'Friday' },
  { dow: 'Sat', day: 16, long: 'Saturday' },
  { dow: 'Sun', day: 17, long: 'Sunday' },
];
const ORBI_TODAY = 13;
const dayOf = (r) => parseInt(String(r.dateSub).replace(/\D/g, ''), 10);
const ordinal = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const timeToMin = (s) => {
  const m = String(s).match(/(\d+):(\d+)\s*(am|pm)/i);
  if (!m) return 0;
  let h = +m[1] % 12; if (m[3].toLowerCase() === 'pm') h += 12;
  return h * 60 + +m[2];
};
const whenLabel = (r) => {
  const d = dayOf(r);
  if (d === ORBI_TODAY) return timeToMin(r.time) >= 17 * 60 ? `Tonight, ${r.time}` : `Today, ${r.time}`;
  if (d === ORBI_TODAY + 1) return `Tomorrow, ${r.time}`;
  return `${r.dateLabel.slice(0, 3)}, ${r.time}`;
};
const KindIcon = ({ kind, ...p }) => { const K = window[ORBI_KIND(kind).icon] || IcSeatF; return <K {...p} />; };

const shadowSoft = (t) => `0 1px 0 ${t.hairline}, 0 10px 26px -16px rgba(20,8,10,0.45)`;

// ─── shared header: "Nearby · city" + actions ───────────────────────────
function DiscoverHeader({ t, nav, right = null }) {
  return (
    <div style={{ padding: '58px 18px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <button style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: t.ink, textAlign: 'left' }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', background: t.surface, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <IcPin size={17} color={t.terracotta} stroke={1.8} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontFamily: ORBI_TYPE.sans, fontSize: 14.5, fontWeight: 600, letterSpacing: -0.1 }}>
            Nearby <IcChevD size={13} stroke={2} color={t.inkMuted} />
          </div>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 0.8, textTransform: 'uppercase', color: t.inkMuted, marginTop: 1 }}>Nolita, New York</div>
        </div>
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {right}
        <button onClick={() => nav('search')} style={{ width: 36, height: 36, borderRadius: '50%', background: t.surface, border: 'none', color: t.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <IcSearch size={17} stroke={1.7} />
        </button>
        <button onClick={() => nav('notifications')} style={{ position: 'relative', width: 36, height: 36, borderRadius: '50%', background: t.surface, border: 'none', color: t.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <IcBell size={18} stroke={1.6} />
          <span style={{ position: 'absolute', top: 7, right: 8, width: 7, height: 7, borderRadius: '50%', background: t.terracotta, boxShadow: `0 0 0 2px ${t.surface}` }} />
        </button>
        <button onClick={() => nav('profile')} style={{ padding: 0, border: 'none', background: 'none', cursor: 'pointer' }}>
          <Avatar src={ORBI_IMAGES.p1} size={36} ring ringColor={t.terracotta} />
        </button>
      </div>
    </div>
  );
}

// ─── Explore view switch: list (feed) ↔ calendar (pick a day) ──────────
function ViewToggle({ t, view, nav }) {
  const seg = (id, icon, target) => (
    <button onClick={() => view !== id && nav(target)} aria-label={id + ' view'} style={{
      width: 38, height: 32, borderRadius: 999, border: 'none', cursor: 'pointer',
      background: view === id ? t.ink : 'transparent', color: view === id ? t.bg : t.inkSoft,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>{icon}</button>
  );
  return (
    <div style={{ display: 'flex', padding: 3, borderRadius: 999, background: t.surface, flexShrink: 0 }}>
      {seg('list', <IcList size={16} stroke={1.8} />, 'home')}
      {seg('calendar', <IcCalendar size={16} stroke={1.8} />, 'calendar')}
      {seg('map', <IcMap size={16} stroke={1.8} />, 'map')}
    </div>
  );
}

// ─── filter chips row ───────────────────────────────────────────────────
function Chip({ t, active, onClick, children, icon = null }) {
  return (
    <button onClick={onClick} style={{
      display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0,
      padding: icon && !children ? '7px 9px' : '7px 12px', borderRadius: 999,
      border: `1px solid ${active ? t.ink : t.divider}`,
      background: active ? t.ink : t.paper, color: active ? t.bg : t.inkSoft,
      fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap',
    }}>
      {icon}{children}
    </button>
  );
}

function KindChips({ t, list, kind, setKind, extra = null }) {
  const counts = ORBI_KINDS.map(k => ({ ...k, n: list.filter(r => r.kind === k.id).length }));
  return (
    <div style={{ display: 'flex', gap: 7, overflowX: 'auto', padding: '0 18px', scrollbarWidth: 'none' }}>
      <Chip t={t} icon={<IcSliders size={15} stroke={1.7} />} />
      {extra}
      {counts.map(k => (
        <Chip key={k.id} t={t} active={kind === k.id} onClick={() => setKind(kind === k.id ? null : k.id)}
          icon={<KindIcon kind={k.id} size={13} stroke={1.8} color={kind === k.id ? t.bg : t.terracotta} />}>
          {k.label} <span style={{ opacity: 0.55, fontFamily: ORBI_TYPE.mono, fontSize: 10.5 }}>{k.n}</span>
        </Chip>
      ))}
    </div>
  );
}

// ─── meta line: date · interested · distance ────────────────────────────
function MetaLine({ r, t, size = 11.5 }) {
  const item = (icon, txt) => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>{icon}{txt}</span>
  );
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 9, color: t.inkMuted, fontSize: size, fontFamily: ORBI_TYPE.sans, flexWrap: 'wrap' }}>
      {item(<IcCalendar size={12} stroke={1.7} />, whenLabel(r))}
      {item(<IcFlameF size={11} color={t.terracotta} />, r.interested)}
      {item(<IcPin size={12} stroke={1.7} />, r.dist)}
    </div>
  );
}

// Web-app rule: a plan needs `min` (≥3) people to happen. Until then: "2 of 4 in · 1 more".
function SpotsTag({ r, t }) {
  const open = r.spots - r.taken;
  const min = r.min || 3;
  const txt = r.full ? 'full'
    : r.taken < min ? `${r.taken} of ${r.spots} in · ${min - r.taken} more`
    : `confirmed · ${open} open`;
  return (
    <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 0.4, color: r.full ? t.inkMuted : r.taken < min ? t.ember : t.terracotta, whiteSpace: 'nowrap' }}>
      {txt}
    </span>
  );
}

// Anonymous host — "someone with 12 mutuals is hosting", never a name.
function OrbitMark({ size = 16, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block', flexShrink: 0 }}>
      <circle cx="11" cy="13" r="6" fill={color} />
      <circle cx="4.5" cy="7" r="2.4" fill={color} />
      <circle cx="18.5" cy="4.5" r="2" fill={color} />
      <circle cx="17" cy="20" r="1.6" fill={color} />
    </svg>
  );
}
const hostLine = (r) => r.host && r.host.name === 'You' ? 'you’re hosting' : `someone with ${r.mutuals || 4} mutuals`;

// ─── compact row (calendar list) ────────────────────────────────────────
function EventRow({ r, t, onTap, going, interested }) {
  return (
    <button onClick={onTap} style={{
      display: 'flex', gap: 13, alignItems: 'center', width: '100%', textAlign: 'left',
      background: 'none', border: 'none', padding: '10px 0', cursor: 'pointer', color: t.ink,
      opacity: r.full ? 0.6 : 1, borderBottom: `1px solid ${t.hairline}`,
    }}>
      <div style={{ position: 'relative', width: 62, height: 62, borderRadius: 14, background: `${t.surface} url(${r.img}) center/cover`, flexShrink: 0, boxShadow: shadowSoft(t) }}>
        {going && (
          <div style={{ position: 'absolute', bottom: -4, right: -4, width: 22, height: 22, borderRadius: '50%', background: t.terracotta, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 0 2px ${t.paper}` }}>
            <IcCheck size={12} color={ORBI_ON} stroke={2.4} />
          </div>
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 20, lineHeight: 1.05, letterSpacing: -0.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.restaurant}</div>
          {interested && <IcStarF size={12} color={t.terracotta} />}
        </div>
        <div style={{ marginTop: 5 }}><MetaLine r={r} t={t} /></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
          <OrbitMark size={14} color={t.terracotta} />
          <span style={{ fontSize: 11.5, color: t.inkSoft, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{hostLine(r)}</span>
          <span style={{ marginLeft: 'auto' }}><SpotsTag r={r} t={t} /></span>
        </div>
      </div>
    </button>
  );
}

// ─── 1 · CALENDAR — pick a day, find something to do ────────────────────
function CalendarScreen({ t, dark, nav, state, setState }) {
  const [day, setDay] = useDS(ORBI_TODAY);
  const [kind, setKind] = useDS(null);
  const [sort, setSort] = useDS('time');
  const [openOnly, setOpenOnly] = useDS(false);
  const interestedIds = state.interestedIds || [];

  const all = state.reservations;
  const ofDay = all.filter(r => dayOf(r) === day);
  const list = ofDay
    .filter(r => !kind || r.kind === kind)
    .filter(r => !openOnly || !r.full)
    .sort((a, b) => sort === 'time' ? timeToMin(a.time) - timeToMin(b.time) : parseFloat(a.dist) - parseFloat(b.dist));
  const wk = ORBI_WEEK.find(w => w.day === day);
  const open = (r) => { setState(x => ({ ...x, selectedId: r.id, from: 'calendar' })); nav('detail'); };
  // (this is Explore's calendar view; "My calendar" is the user's own agenda)

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, display: 'flex', flexDirection: 'column' }}>
      <DiscoverHeader t={t} nav={nav} />

      {/* Explore · calendar view */}
      <div style={{ padding: '16px 18px 0', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 2 }}>pick a day</div>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 30, lineHeight: 1, letterSpacing: -0.6 }}>what’s your orbi into?</div>
        </div>
        <ViewToggle t={t} view="calendar" nav={nav} />
      </div>

      {/* Week strip */}
      <div style={{ padding: '16px 14px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          {ORBI_WEEK.map(w => {
            const evs = all.filter(r => dayOf(r) === w.day);
            const goingEv = evs.find(r => state.rsvpedIds.includes(r.id));
            const sel = w.day === day;
            return (
              <button key={w.day} onClick={() => setDay(w.day)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, width: 50, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, color: t.ink }}>
                <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 0.8, textTransform: 'uppercase', color: w.day === ORBI_TODAY ? t.terracotta : t.inkMuted }}>{w.dow}</span>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%', position: 'relative',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: goingEv && !sel ? `url(${goingEv.img}) center/cover` : sel ? t.ink : 'transparent',
                  color: sel ? t.bg : t.ink,
                  boxShadow: goingEv ? `0 0 0 2px ${t.terracotta}` : 'none',
                  fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 21,
                  transition: 'background 0.2s',
                }}>
                  {goingEv && !sel ? <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'rgba(20,8,10,0.25)' }} /> : w.day}
                </div>
                <div style={{ display: 'flex', gap: 3, height: 4 }}>
                  {evs.slice(0, 3).map(e => <span key={e.id} style={{ width: 4, height: 4, borderRadius: '50%', background: sel ? t.terracotta : t.inkFaint }} />)}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Day sheet */}
      <div style={{ flex: 1, minHeight: 0, background: t.paper, borderRadius: '26px 26px 0 0', boxShadow: `0 -1px 0 ${t.hairline}, 0 -18px 40px -24px rgba(20,8,10,0.5)`, display: 'flex', flexDirection: 'column' }}>
        <div style={{ width: 36, height: 4, borderRadius: 4, background: t.divider, margin: '9px auto 0' }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px 12px' }}>
          <button onClick={() => setDay(d => Math.max(11, d - 1))} style={{ width: 34, height: 34, border: 'none', borderRadius: '50%', background: 'transparent', color: day > 11 ? t.ink : t.inkFaint, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IcChevL size={18} /></button>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 25, letterSpacing: -0.3, lineHeight: 1 }}>{wk.long}, November {ordinal(day)}</div>
            <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1, textTransform: 'uppercase', color: t.inkMuted, marginTop: 4 }}>
              {day === ORBI_TODAY ? 'today · ' : ''}{ofDay.length} {ofDay.length === 1 ? 'plan' : 'plans'} in your orbit
            </div>
          </div>
          <button onClick={() => setDay(d => Math.min(17, d + 1))} style={{ width: 34, height: 34, border: 'none', borderRadius: '50%', background: 'transparent', color: day < 17 ? t.ink : t.inkFaint, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IcChevR size={18} /></button>
        </div>

        <KindChips t={t} list={ofDay} kind={kind} setKind={setKind} extra={<>
          <Chip t={t} onClick={() => setSort(s => s === 'time' ? 'near' : 'time')} icon={<IcChevD size={12} stroke={2} />}>{sort === 'time' ? 'by time' : 'nearest'}</Chip>
          <Chip t={t} active={openOnly} onClick={() => setOpenOnly(v => !v)}>spots open</Chip>
        </>} />

        <div style={{ flex: 1, overflowY: 'auto', padding: '6px 18px 130px', scrollbarWidth: 'none' }}>
          {list.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '44px 20px' }}>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 24, marginBottom: 6 }}>a quiet day.</div>
              <div style={{ fontSize: 13, color: t.inkSoft, lineHeight: 1.5, marginBottom: 18 }}>nothing open yet — be the one who opens a table.</div>
              <button onClick={() => nav('create')} style={{ padding: '12px 20px', borderRadius: 999, border: 'none', background: t.ink, color: t.bg, fontFamily: ORBI_TYPE.sans, fontSize: 13.5, fontWeight: 500, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <IcPlus size={15} stroke={2} /> Host something on {wk.long}
              </button>
            </div>
          ) : list.map(r => (
            <EventRow key={r.id} r={r} t={t} onTap={() => open(r)}
              going={state.rsvpedIds.includes(r.id)} interested={interestedIds.includes(r.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── 2 · EXPLORE — whatever you're into ─────────────────────────────────
const ORBI_REASONS = {
  r1: 'Because you loved Lilia', n1: 'New in your orbit this week', r9: 'Aria and Theo saved it too',
  r8: 'Popular with people you’ve met', r10: 'You liked morning run club', n3: 'Trending near you',
  r5: 'Because you picked “a quiet night”', n4: 'Quiet spot, close to home', r11: 'New in the city, like you were',
};

function ExploreCard({ r, t, onTap, interested, onStar }) {
  const reason = ORBI_REASONS[r.id] || (r.host && r.host.name === 'You' ? 'Your plan' : null);
  return (
    <div onClick={onTap} style={{ display: 'flex', gap: 13, padding: 11, background: t.paper, borderRadius: 20, boxShadow: shadowSoft(t), cursor: 'pointer', opacity: r.full ? 0.62 : 1 }}>
      <div style={{ position: 'relative', width: 104, height: 112, borderRadius: 14, background: `${t.surface} url(${r.img}) center/cover`, flexShrink: 0, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 6, bottom: 6, display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 7px 4px', borderRadius: 999, background: 'rgba(20,8,10,0.5)', backdropFilter: 'blur(6px)', color: '#F1EBD8', fontSize: 10, fontWeight: 500 }}>
          <KindIcon kind={r.kind} size={10} stroke={1.8} color="#F1EBD8" /> {ORBI_KIND(r.kind).label}
        </div>
      </div>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', paddingTop: 2 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
          <div style={{ flex: 1, fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 21, lineHeight: 1.02, letterSpacing: -0.2, color: t.ink }}>{r.restaurant}</div>
          <button onClick={(e) => { e.stopPropagation(); onStar(); }} style={{ background: 'none', border: 'none', padding: 2, cursor: 'pointer', color: interested ? t.terracotta : t.inkFaint }}>
            {interested ? <IcStarF size={18} /> : <IcStar size={18} stroke={1.6} />}
          </button>
        </div>
        <div style={{ marginTop: 6 }}><MetaLine r={r} t={t} size={11} /></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 6, fontSize: 11.5, color: t.inkSoft, whiteSpace: 'nowrap', overflow: 'hidden' }}>
          <IcPin size={11} stroke={1.7} color={t.inkMuted} /> {r.neighborhood}{r.price ? ` · ${r.price}` : ''}
          <span style={{ color: t.inkFaint }}>·</span> <OrbitMark size={11} color={t.terracotta} /> {r.mutuals} mutuals
        </div>
        {reason && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 6, fontSize: 11.5, color: t.terracotta, fontStyle: 'italic', fontFamily: ORBI_TYPE.display }}>
            <IcSpark size={11} stroke={1.8} /> <span style={{ fontSize: 14 }}>{reason}</span>
          </div>
        )}
        <div style={{ marginTop: 'auto', paddingTop: 6, display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 8px', borderRadius: 999, background: t.surface, fontSize: 10.5, color: t.inkSoft }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: (ORBI_OCCASIONS.find(o => o.label === r.occasion) || {}).dot || t.terracotta }} />{r.occasion}
          </span>
          {r.free && <span style={{ padding: '3px 8px', borderRadius: 999, background: t.surface, fontSize: 10.5, color: t.olive, fontWeight: 600 }}>free</span>}
          <span style={{ marginLeft: 'auto' }}><SpotsTag r={r} t={t} /></span>
        </div>
      </div>
    </div>
  );
}

function ExploreScreen({ t, dark, nav, state, setState }) {
  const [kind, setKind] = useDS(null);
  const [when, setWhen] = useDS('week');
  const interestedIds = state.interestedIds || [];
  const toggleStar = (id) => setState(x => {
    const cur = x.interestedIds || [];
    return { ...x, interestedIds: cur.includes(id) ? cur.filter(i => i !== id) : [...cur, id] };
  });
  const open = (r) => { setState(x => ({ ...x, selectedId: r.id, from: 'home' })); nav('detail'); };

  const base = state.reservations.filter(r => when === 'week' || (when === 'today' ? dayOf(r) === ORBI_TODAY : dayOf(r) >= 16));
  // "Plans show up in the order that fits you" — quiz answers rank the list.
  const prefs = state.prefs || { interests: [], times: [], hoods: [] };
  const fit = (r) => (prefs.interests.includes(r.kind) ? 2 : 0) + (prefs.hoods.includes(r.neighborhood) ? 1 : 0) + (r.full ? -5 : 0);
  const list = base.filter(r => !kind || r.kind === kind).sort((a, b) => fit(b) - fit(a));
  const trending = [...state.reservations].filter(r => !r.full).sort((a, b) => b.interested - a.interested).slice(0, 4);

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, display: 'flex', flexDirection: 'column' }}>
      <DiscoverHeader t={t} nav={nav} />

      <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 130, scrollbarWidth: 'none' }}>
        <div style={{ padding: '18px 18px 14px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}>
          <div>
            <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 4 }}>this week · {state.reservations.length} plans</div>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 40, lineHeight: 0.98, letterSpacing: -1 }}>what’s your<br/>orbi into?</div>
          </div>
          <ViewToggle t={t} view="list" nav={nav} />
        </div>

        <KindChips t={t} list={base} kind={kind} setKind={setKind} extra={<>
          <Chip t={t} active onClick={() => setWhen(w => w === 'week' ? 'today' : w === 'today' ? 'weekend' : 'week')} icon={<IcChevD size={12} stroke={2} color={t.bg} />}>
            {when === 'week' ? 'this week' : when === 'today' ? 'today' : 'weekend'}
          </Chip>
        </>} />

        {!kind && window.ExplorePrompts && <ExplorePrompts t={t} nav={nav} state={state} />}
        {/* Trending carousel */}
        {!kind && (
          <div style={{ marginTop: 22 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '0 18px', marginBottom: 10 }}>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22 }}>filling up fast</div>
              <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1, textTransform: 'uppercase', color: t.inkMuted }}>most interest</span>
            </div>
            <div style={{ display: 'flex', gap: 12, overflowX: 'auto', padding: '0 18px 6px', scrollbarWidth: 'none' }}>
              {trending.map(r => (
                <button key={r.id} onClick={() => open(r)} style={{ position: 'relative', flexShrink: 0, width: 190, height: 220, borderRadius: 20, border: 'none', padding: 0, cursor: 'pointer', overflow: 'hidden', background: `${t.surface} url(${r.img}) center/cover`, textAlign: 'left', boxShadow: shadowSoft(t) }}>
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(20,8,10,0) 40%, rgba(20,8,10,0.85) 100%)' }} />
                  <div style={{ position: 'absolute', top: 10, left: 10, display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 999, background: t.terracotta, color: ORBI_ON, fontSize: 10.5, fontWeight: 600 }}>
                    <IcFlameF size={10} color={ORBI_ON} /> {r.interested} interested
                  </div>
                  <div style={{ position: 'absolute', left: 12, right: 12, bottom: 12, color: '#F1EBD8' }}>
                    <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, lineHeight: 1 }}>{r.restaurant}</div>
                    <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 0.8, textTransform: 'uppercase', opacity: 0.8, marginTop: 5 }}>{whenLabel(r)} · {r.dist}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div style={{ padding: '22px 18px 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22 }}>{kind ? ORBI_KIND(kind).label : 'picked for you'}</div>
          {list.length === 0
            ? <div style={{ fontSize: 13, color: t.inkSoft, padding: '20px 0' }}>nothing here yet — try another day.</div>
            : list.map(r => (
              <ExploreCard key={r.id} r={r} t={t} onTap={() => open(r)}
                interested={interestedIds.includes(r.id)} onStar={() => toggleStar(r.id)} />
            ))}
        </div>
      </div>
    </div>
  );
}

// ─── 3 · MAP — see what's happening nearby ──────────────────────────────
function OrbiMapBase({ t, dark }) {
  // Is the surface dark? Pick water that reads on either.
  const hex = String(t.bg).replace('#', '');
  const lum = hex.length === 6 ? (parseInt(hex.slice(0, 2), 16) * 0.3 + parseInt(hex.slice(2, 4), 16) * 0.59 + parseInt(hex.slice(4, 6), 16) * 0.11) : 200;
  const water = lum < 110 ? 'rgba(0,0,0,0.32)' : 'rgba(70,96,104,0.20)';
  const land = t.bgSoft;
  const label = { fontFamily: ORBI_TYPE.mono, fontSize: 8.5, letterSpacing: 1.6, fill: t.inkMuted, opacity: 0.8 };
  return (
    <svg viewBox="0 0 400 870" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <rect width="400" height="870" fill={land} />
      {/* street grid — Manhattan tilt */}
      <g stroke={t.ink} strokeWidth="1" opacity="0.07">
        {Array.from({ length: 36 }).map((_, i) => <line key={'a' + i} x1={-260 + i * 22} y1="0" x2={-260 + i * 22 + 320} y2="870" />)}
        {Array.from({ length: 44 }).map((_, i) => <line key={'b' + i} x1="0" y1={i * 24 - 120} x2="400" y2={i * 24 - 280} />)}
      </g>
      {/* parks */}
      <rect x="268" y="150" width="56" height="40" rx="8" fill={t.olive} opacity="0.32" transform="rotate(-14 296 170)" />
      <rect x="132" y="420" width="30" height="26" rx="6" fill={t.olive} opacity="0.28" />
      {/* Hudson */}
      <path d="M0 0 L36 0 Q30 430 24 870 L0 870 Z" fill={water} />
      {/* East River */}
      <path d="M238 0 L270 0 Q250 440 262 870 L232 870 Q222 440 238 0 Z" fill={water} />
      {/* avenues */}
      <g stroke={t.ink} strokeWidth="1.6" opacity="0.14" fill="none">
        <path d="M60 0 Q130 430 110 870" />
        <path d="M140 0 Q190 420 190 870" />
        <path d="M300 0 Q330 430 345 870" />
      </g>
      <text x="62" y="350" style={label}>WEST VILLAGE</text>
      <text x="160" y="360" style={label}>NOLITA</text>
      <text x="170" y="600" style={label}>L.E.S.</text>
      <text x="100" y="720" style={label}>TRIBECA</text>
      <text x="282" y="420" style={label}>WILLIAMSBURG</text>
      <text x="280" y="110" style={label}>GREENPOINT</text>
      <text x="286" y="760" style={label}>FORT GREENE</text>
      <text x="330" y="560" style={label}>BUSHWICK</text>
    </svg>
  );
}

function MapScreen({ t, dark, nav, state, setState }) {
  const [kind, setKind] = useDS(null);
  const [sel, setSel] = useDS('r1');
  const [mutualsOnly, setMutualsOnly] = useDS(true);
  const all = state.reservations.filter(r => !mutualsOnly || r.fromMutuals !== false);
  const list = all.filter(r => !kind || r.kind === kind);
  const r = all.find(x => x.id === sel) || list[0];
  const open = (ev) => { setState(x => ({ ...x, selectedId: ev.id, from: 'map' })); nav('detail'); };

  return (
    <div style={{ height: '100%', position: 'relative', overflow: 'hidden', background: t.bgSoft, fontFamily: ORBI_TYPE.sans, color: t.ink }}>
      <OrbiMapBase t={t} dark={dark} />

      {/* Pins — area between header (top 150) and sheet */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, bottom: 270 }}>
        {list.map(ev => {
          const active = ev.id === (r && r.id);
          return (
            <button key={ev.id} onClick={() => setSel(ev.id)} style={{
              position: 'absolute', left: `${ev.x}%`, top: `${ev.y}%`, transform: `translate(-50%, -100%) scale(${active ? 1.12 : 1})`,
              background: 'none', border: 'none', padding: 0, cursor: 'pointer', zIndex: active ? 5 : 1,
              display: 'flex', flexDirection: 'column', alignItems: 'center', transition: `transform 0.25s ${ORBI_EASE.candle}`,
            }}>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', inset: 0, transform: 'rotate(8deg) translate(4px, -2px)', borderRadius: 12, background: t.paper, opacity: 0.85, boxShadow: shadowSoft(t) }} />
                <div style={{
                  position: 'relative', width: 46, height: 46, borderRadius: 12,
                  background: `${t.surface} url(${ev.img}) center/cover`,
                  border: `3px solid ${active ? t.terracotta : t.paper}`,
                  boxShadow: '0 8px 18px -8px rgba(20,8,10,0.6)', opacity: ev.full ? 0.6 : 1,
                }} />
                {(state.rsvpedIds.includes(ev.id)) && (
                  <div style={{ position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: '50%', background: t.terracotta, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 0 2px ${t.paper}` }}>
                    <IcCheck size={10} color={ORBI_ON} stroke={2.6} />
                  </div>
                )}
              </div>
              <div style={{ marginTop: 5, maxWidth: 92, padding: '2px 6px', borderRadius: 6, background: active ? t.ink : 'transparent', color: active ? t.bg : t.ink, fontSize: 10, fontWeight: 600, lineHeight: 1.2, textAlign: 'center', textShadow: active ? 'none' : `0 0 4px ${t.bgSoft}, 0 0 4px ${t.bgSoft}` }}>
                {ev.restaurant}
                {active && <div style={{ fontWeight: 400, opacity: 0.75, fontSize: 9 }}>{ev.dateLabel.slice(0, 3)} · {ev.time}</div>}
              </div>
            </button>
          );
        })}
        {/* you */}
        <div style={{ position: 'absolute', left: '44%', top: '58%', transform: 'translate(-50%,-50%)' }}>
          <div style={{ width: 16, height: 16, borderRadius: '50%', background: t.terracotta, border: `3px solid ${t.paper}`, animation: 'orbi-pulse-ring 2s infinite' }} />
        </div>
      </div>

      {/* Top overlay */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingBottom: 14, background: `linear-gradient(180deg, ${t.bg} 0%, ${t.bg}ee 70%, ${t.bg}00 100%)`, zIndex: 10 }}>
        <DiscoverHeader t={t} nav={nav} />
        <div style={{ padding: '12px 18px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 30, lineHeight: 1, letterSpacing: -0.6 }}>what’s your orbi into?</div>
          <ViewToggle t={t} view="map" nav={nav} />
        </div>
        <div style={{ marginTop: 12 }}>
          <KindChips t={t} list={all} kind={kind} setKind={(k) => { setKind(k); const first = all.find(x => !k || x.kind === k); if (first) setSel(first.id); }}
            extra={<Chip t={t} active={mutualsOnly} onClick={() => setMutualsOnly(v => !v)} icon={<OrbitMark size={13} color={mutualsOnly ? t.bg : t.terracotta} />}>only my mutuals</Chip>} />
        </div>
      </div>

      {/* Map controls */}
      <div style={{ position: 'absolute', right: 16, bottom: 262, display: 'flex', flexDirection: 'column', gap: 8, zIndex: 10 }}>
        <button style={{ width: 40, height: 40, borderRadius: '50%', border: 'none', background: t.paper, color: t.terracotta, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: shadowSoft(t) }}>
          <IcLocate size={19} stroke={1.7} />
        </button>
      </div>

      {/* Peek sheet */}
      {r && (
        <div style={{ position: 'absolute', left: 12, right: 12, bottom: 112, zIndex: 20 }}>
          <div onClick={() => open(r)} style={{ background: t.paper, borderRadius: 22, padding: 12, display: 'flex', gap: 12, cursor: 'pointer', boxShadow: `0 1px 0 ${t.hairline}, 0 20px 40px -18px rgba(20,8,10,0.6)`, animation: 'orbi-fadein 0.3s' }} key={r.id}>
            <div style={{ width: 84, height: 96, borderRadius: 14, background: `${t.surface} url(${r.img}) center/cover`, flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1, textTransform: 'uppercase', color: t.terracotta, display: 'flex', alignItems: 'center', gap: 5 }}>
                <KindIcon kind={r.kind} size={11} stroke={1.8} color={t.terracotta} /> {ORBI_KIND(r.kind).label} · {r.neighborhood}
              </div>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 23, lineHeight: 1.05, marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.restaurant}</div>
              <div style={{ marginTop: 5 }}><MetaLine r={r} t={t} size={11} /></div>
              <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
                <OrbitMark size={15} color={t.terracotta} />
                <span style={{ fontSize: 11.5, color: t.inkSoft }}><SpotsTag r={r} t={t} /></span>
                <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, color: t.ink }}>see <IcArrowR size={13} stroke={2} /></span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Mini map for detail ────────────────────────────────────────────────
function MiniMap({ r, t, dark }) {
  return (
    <div style={{ position: 'relative', height: 132, borderRadius: 16, overflow: 'hidden', background: t.bgSoft }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(2.2) translate(${(50 - r.x) * 0.6}%, ${(50 - r.y) * 0.3}%)`, transformOrigin: 'center' }}>
        <OrbiMapBase t={t} dark={dark} />
      </div>
      <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -100%)' }}>
        <IcPin size={30} color={t.terracotta} fill />
      </div>
    </div>
  );
}

// ─── Static wrappers for the canvas ─────────────────────────────────────
function StaticDiscover({ Screen, tab, dark, stateOver = {} }) {
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  const [s, setS] = React.useState(() => ({
    screen: tab, reservations: seedReservations(), pastEvents: seedPastEvents(), connections: seedConnections(),
    rsvpedIds: ['r2', 'n3'], interestedIds: ['r8', 'n3', 'r1'], selectedId: 'r1', revealStep: 4, ...stateOver,
  }));
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <div style={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
        <Screen t={t} dark={dark} nav={() => {}} state={s} setState={setS} />
        {tab && <TabBar active={tab} onNav={() => {}} t={t} dark={dark} />}
      </div>
    </IOSDevice>
  );
}

Object.assign(window, {
  IcMap, IcStar, IcStarF, IcSliders, IcNavigate, IcLocate, IcSpark,
  CalendarScreen, ExploreScreen, MapScreen, MiniMap, StaticDiscover, ORBI_TODAY, whenLabel,
  DiscoverHeader, EventRow, SpotsTag, OrbitMark, KindIcon, Chip, ORBI_WEEK, dayOf, timeToMin, ordinal, shadowSoft,
});
