// ORBI — the interactive iOS prototype
// Single state machine, single device, full clickable nav.
// State persists to localStorage so refreshes don't lose your spot.

const { useState, useEffect, useRef, useMemo, useCallback } = React;

// ─── seed data ───────────────────────────────────────────────────────────
// Discovery extras: distance, interest, map position (% of map), address.
const ORBI_EXTRAS = {
  r1:  { dist: '0.3 mi', interested: 24, x: 42, y: 50, address: '47 E Houston St' },
  r2:  { dist: '2.1 mi', interested: 41, x: 78, y: 92, address: '4 Clinton Ave' },
  r8:  { dist: '1.6 mi', interested: 63, x: 80, y: 62, address: '132 N 5th St' },
  r9:  { dist: '0.6 mi', interested: 18, x: 50, y: 70, address: '134 Eldridge St' },
  r10: { dist: '2.4 mi', interested: 52, x: 74, y: 10, address: 'N 12th St entrance', free: true },
  r4:  { dist: '0.8 mi', interested: 37, x: 54, y: 24, address: '15 Avenue A' },
  r11: { dist: '3.0 mi', interested: 15, x: 90, y: 44, address: '18 Grattan St' },
  r5:  { dist: '1.9 mi', interested: 29, x: 74, y: 36, address: '80 Wythe Ave' },
  n1:  { dist: '1.1 mi', interested: 46, x: 20, y: 46, address: '51 Grove St' },
  n2:  { dist: '1.0 mi', interested: 22, x: 22, y: 64, address: '52 Grove St' },
  n3:  { dist: '1.4 mi', interested: 58, x: 11, y: 18, address: 'Pier 45', free: true },
  n4:  { dist: '2.2 mi', interested: 19, x: 90, y: 20, address: '69 Grand St' },
  n5:  { dist: '0.9 mi', interested: 33, x: 32, y: 88, address: '71 N Moore St' },
  w1:  { dist: '3.4 mi', interested: 71, x: 36, y: 6,  address: '1000 5th Ave', price: '$' },
  w2:  { dist: '1.2 mi', interested: 27, x: 56, y: 92, address: '103 Avenue B', price: '$$$' },
  w3:  { dist: '0.7 mi', interested: 31, x: 32, y: 28, address: '2 Astor Pl', price: '$' },
};
// Web-app rules: host is anonymous ("someone with N mutuals"), every plan needs
// a minimum of 3 to happen, price tier shown as $–$$$$, and whether it comes from your mutuals.
const ORBI_MUTUALS = { r1: 12, r2: 8, r8: 21, r9: 5, r10: 17, r4: 9, r11: 3, r5: 14, n1: 11, n2: 6, n3: 19, n4: 2, n5: 7 };
const ORBI_PRICE   = { r1: '$$$', r2: '$$', r8: '$', r9: '$$', r10: '', r4: '$$', r11: '$', r5: '$$$', n1: '$$', n2: '$$', n3: '', n4: '$', n5: '$' };
const ORBI_withExtras = (list) => list.map(r => ({
  min: 3, mutuals: ORBI_MUTUALS[r.id] || 4, price: ORBI_PRICE[r.id] ?? '$$',
  fromMutuals: !['r11', 'n4'].includes(r.id),
  ...r, ...(ORBI_EXTRAS[r.id] || {}),
}));

const seedReservations = () => ORBI_withExtras([
  { id: 'w1', kind: 'culture', host: { name: 'Faye', img: ORBI_IMAGES.p2 }, restaurant: 'A visit to the Met', neighborhood: 'Upper East Side',
    img: ORBI_IMAGES.group7, dateLabel: 'Saturday', dateSub: 'Nov 16', time: '11:00am', spots: 6, taken: 4,
    occasion: 'no plans, no agenda', note: 'Two hours, the Egyptian wing, then coffee on the steps.', mutuals: 13 },
  { id: 'w2', kind: 'wellness', host: { name: 'Em', img: ORBI_IMAGES.p6 }, restaurant: 'Sauna at Bathhouse', neighborhood: 'East Village',
    img: ORBI_IMAGES.candle, dateLabel: 'Sunday', dateSub: 'Nov 17', time: '5:00pm', spots: 4, taken: 2,
    occasion: 'a quiet night', note: 'Hot, cold, repeat. Sunday reset before the week.', mutuals: 9 },
  { id: 'w3', kind: 'study', host: { name: 'Daniel', img: ORBI_IMAGES.p4 }, restaurant: 'Networking breakfast · finance', neighborhood: 'NoHo',
    img: ORBI_IMAGES.brunch, dateLabel: 'Wednesday', dateSub: 'Nov 13', time: '8:00am', spots: 5, taken: 2,
    occasion: 'new in the city', note: 'Six people in finance, one long table, no pitching.', mutuals: 16 },
  { id: 'n1', kind: 'dinner', host: { name: 'Aria', img: ORBI_IMAGES.p6 }, restaurant: 'Via Carota', neighborhood: 'West Village',
    img: ORBI_IMAGES.table3, dateLabel: 'Monday', dateSub: 'Nov 11', time: '7:00pm', spots: 4, taken: 1,
    occasion: 'new in the city', note: 'Monday dinners are underrated. Come hungry, leave with a new friend.' },
  { id: 'n2', kind: 'drinks', host: { name: 'Sam', img: ORBI_IMAGES.p5 }, restaurant: 'Bar Pisellino', neighborhood: 'West Village',
    img: ORBI_IMAGES.cocktail, dateLabel: 'Tuesday', dateSub: 'Nov 12', time: '6:30pm', spots: 6, taken: 2,
    occasion: 'after-work', note: 'One negroni, standing at the bar, Italian-style. Then we see.' },
  { id: 'n3', kind: 'run', host: { name: 'Kit', img: ORBI_IMAGES.p3 }, restaurant: 'Hudson River Run', neighborhood: 'Pier 45',
    img: ORBI_IMAGES.park, dateLabel: 'Wednesday', dateSub: 'Nov 13', time: '7:00am', spots: 12, taken: 6,
    occasion: 'morning run club', note: '6k along the river, 6:00 pace. Bagels after, on me.' },
  { id: 'n4', kind: 'coffee', host: { name: 'Otto', img: ORBI_IMAGES.p8 }, restaurant: 'Devoción', neighborhood: 'Williamsburg',
    img: ORBI_IMAGES.brunch, dateLabel: 'Wednesday', dateSub: 'Nov 13', time: '9:30am', spots: 4, taken: 1,
    occasion: 'working through something', note: 'Laptops closed for the first hour. Talk to me about anything.' },
  { id: 'n5', kind: 'watch', host: { name: 'Jules', img: ORBI_IMAGES.p4 }, restaurant: 'Smith & Mills', neighborhood: 'Tribeca',
    img: ORBI_IMAGES.pub, dateLabel: 'Thursday', dateSub: 'Nov 14', time: '8:15pm', spots: 6, taken: 3,
    occasion: 'watching the match', note: 'Thursday night game, a booth in the back, sound on.' },
  { id: 'r1', kind: 'dinner', host: { name: 'Lena', img: ORBI_IMAGES.p2 }, restaurant: 'Estela', neighborhood: 'Nolita',
    img: ORBI_IMAGES.table1, dateLabel: 'Thursday', dateSub: 'Nov 14', time: '7:30pm', spots: 4, taken: 2,
    occasion: 'after-work', note: 'Late dinner. I’ve been saving this table for months.' },
  { id: 'r2', kind: 'dinner', host: { name: 'Marcus', img: ORBI_IMAGES.p4 }, restaurant: 'Sailor', neighborhood: 'Fort Greene',
    img: ORBI_IMAGES.bistro, dateLabel: 'Saturday', dateSub: 'Nov 16', time: '1:00pm', spots: 6, taken: 3,
    occasion: 'slow brunch', note: 'No agenda. The kind of lunch that becomes dinner.' },
  { id: 'r8', kind: 'watch', host: { name: 'Diego', img: ORBI_IMAGES.p7 }, restaurant: 'Banter Bar', neighborhood: 'Williamsburg',
    img: ORBI_IMAGES.sports, dateLabel: 'Sunday', dateSub: 'Nov 17', time: '11:00am', spots: 8, taken: 5,
    occasion: 'watching the match', note: 'World Cup quarterfinal. Arrive early, the good seats go fast.' },
  { id: 'r9', kind: 'drinks', host: { name: 'Priya', img: ORBI_IMAGES.p3 }, restaurant: 'Attaboy', neighborhood: 'Lower East Side',
    img: ORBI_IMAGES.bar, dateLabel: 'Friday', dateSub: 'Nov 15', time: '9:30pm', spots: 4, taken: 1,
    occasion: 'a round of drinks', note: 'No menu, just tell the bartender a mood. Bring yours.' },
  { id: 'r10', kind: 'run', host: { name: 'Tess', img: ORBI_IMAGES.p5 }, restaurant: 'McCarren Park', neighborhood: 'Greenpoint',
    img: ORBI_IMAGES.run, dateLabel: 'Saturday', dateSub: 'Nov 16', time: '8:00am', spots: 10, taken: 4,
    occasion: 'morning run club', note: 'Easy 5k, coffee after. Pace is conversational, nobody gets dropped.' },
  { id: 'r4', kind: 'dinner', host: { name: 'Theo', img: ORBI_IMAGES.p7 }, restaurant: 'Foul Witch', neighborhood: 'East Village',
    img: ORBI_IMAGES.pasta, dateLabel: 'Wednesday', dateSub: 'Nov 13', time: '8:00pm', spots: 4, taken: 4,
    occasion: 'long lunch', note: 'Table is full — next one drops Sunday.', full: true },
  { id: 'r11', kind: 'coffee', host: { name: 'June', img: ORBI_IMAGES.p6 }, restaurant: 'Sey Coffee', neighborhood: 'Bushwick',
    img: ORBI_IMAGES.coffee, dateLabel: 'Sunday', dateSub: 'Nov 17', time: '10:00am', spots: 4, taken: 2,
    occasion: 'new in the city', note: 'New here, learning the neighborhoods one flat white at a time.' },
  { id: 'r5', kind: 'dinner', host: { name: 'Mira', img: ORBI_IMAGES.p5 }, restaurant: 'Le Crocodile', neighborhood: 'Williamsburg',
    img: ORBI_IMAGES.candle, dateLabel: 'Sunday', dateSub: 'Nov 17', time: '7:00pm', spots: 4, taken: 1,
    occasion: 'a quiet night', note: 'Looking for warm conversation, not loud company.' },
]);

const seedPastEvents = () => ([
  { id: 'e1', restaurant: 'Lilia', neighborhood: 'Williamsburg', date: 'Last Friday', occasion: 'a quiet night',
    photos: [ORBI_IMAGES.people1, ORBI_IMAGES.pasta, ORBI_IMAGES.group1, ORBI_IMAGES.candle],
    attendees: [
      { id: 'u1', name: 'Naomi K.', img: ORBI_IMAGES.p2, visible: true },
      { id: 'u2', name: 'Daniel R.', img: ORBI_IMAGES.p4, visible: false },
      { id: 'u3', name: 'Iris M.', img: ORBI_IMAGES.p6, visible: true },
      { id: 'me', name: 'You',     img: ORBI_IMAGES.p1, visible: true }] },
  { id: 'e2', restaurant: 'Wildair', neighborhood: 'Lower East Side', date: 'Oct 28', occasion: 'after-work',
    photos: [ORBI_IMAGES.people3, ORBI_IMAGES.wine, ORBI_IMAGES.group2, ORBI_IMAGES.bistro],
    attendees: [
      { id: 'u4', name: 'Mara S.', img: ORBI_IMAGES.p3, visible: false },
      { id: 'u5', name: 'Theo P.', img: ORBI_IMAGES.p5, visible: true },
      { id: 'u6', name: 'Jules O.', img: ORBI_IMAGES.p8, visible: false }] },
  { id: 'e3', restaurant: 'Misi', neighborhood: 'Williamsburg', date: 'Oct 19', occasion: 'long lunch',
    photos: [ORBI_IMAGES.people4, ORBI_IMAGES.pasta, ORBI_IMAGES.group3, ORBI_IMAGES.people2, ORBI_IMAGES.wine],
    attendees: [
      { id: 'u7', name: 'Aria L.',  img: ORBI_IMAGES.p7, visible: true },
      { id: 'me', name: 'You',      img: ORBI_IMAGES.p1, visible: true },
      { id: 'u2', name: 'Daniel R.',img: ORBI_IMAGES.p4, visible: false },
      { id: 'u8', name: 'Em V.',    img: ORBI_IMAGES.p6, visible: true },
      { id: 'u1', name: 'Naomi K.', img: ORBI_IMAGES.p2, visible: true }] },
  { id: 'e4', restaurant: 'Claud', neighborhood: 'East Village', date: 'Oct 4', occasion: 'someone’s birthday',
    photos: [ORBI_IMAGES.people5, ORBI_IMAGES.candle, ORBI_IMAGES.group4, ORBI_IMAGES.wine],
    attendees: [
      { id: 'u9', name: 'Sam W.',    img: ORBI_IMAGES.p5, visible: true },
      { id: 'u10', name: 'Otto N.',  img: ORBI_IMAGES.p8, visible: true },
      { id: 'u11', name: 'Kit B.',   img: ORBI_IMAGES.p3, visible: false }] },
  { id: 'e5', restaurant: 'Lilia', neighborhood: 'Williamsburg', date: 'Sep 22', occasion: 'slow brunch',
    photos: [ORBI_IMAGES.people6, ORBI_IMAGES.brunch, ORBI_IMAGES.group5],
    attendees: [
      { id: 'me', name: 'You',     img: ORBI_IMAGES.p1, visible: true },
      { id: 'u5', name: 'Theo P.', img: ORBI_IMAGES.p5, visible: true },
      { id: 'u4', name: 'Mara S.', img: ORBI_IMAGES.p3, visible: false }] },
  { id: 'e6', restaurant: 'Don Angie', neighborhood: 'West Village', date: 'Sep 8', occasion: 'long lunch',
    photos: [ORBI_IMAGES.people2, ORBI_IMAGES.pasta, ORBI_IMAGES.group6, ORBI_IMAGES.wine, ORBI_IMAGES.group8],
    attendees: [
      { id: 'u7', name: 'Aria L.',  img: ORBI_IMAGES.p7, visible: false },
      { id: 'u12', name: 'Faye D.', img: ORBI_IMAGES.p2, visible: false },
      { id: 'me', name: 'You',      img: ORBI_IMAGES.p1, visible: true },
      { id: 'u9', name: 'Sam W.',   img: ORBI_IMAGES.p5, visible: true }] },
]);

const seedConnections = () => ([
  { id: 'c1', name: 'Naomi K.', img: ORBI_IMAGES.p2, met: 'Lilia', context: 'sat across from you' },
  { id: 'c2', name: 'Daniel R.', img: ORBI_IMAGES.p4, met: 'Lilia', context: 'next to you, talked about Brittany' },
  { id: 'c3', name: 'Iris M.',   img: ORBI_IMAGES.p6, met: 'Lilia', context: 'host of the table' },
]);

// ─── small primitives ───────────────────────────────────────────────────
function Pill({ children, color, bg, style = {} }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '4px 10px 5px', borderRadius: 999,
      fontFamily: ORBI_TYPE.sans, fontSize: 11.5, fontWeight: 500,
      letterSpacing: 0.2, color, background: bg, lineHeight: 1.2,
      whiteSpace: 'nowrap',
      ...style,
    }}>{children}</span>
  );
}

function SeatBar({ taken, spots, color, dimColor }) {
  // Visual: dots representing seats. Filled = taken (mystery — never says who).
  // Empty = available. Subtle and editorial.
  return (
    <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
      {Array.from({ length: spots }).map((_, i) => (
        <div key={i} style={{
          width: 7, height: 7, borderRadius: '50%',
          background: i < taken ? color : 'transparent',
          border: `1px solid ${i < taken ? color : dimColor}`,
        }} />
      ))}
    </div>
  );
}

// Reservation card — the atomic unit of the feed.
function ResvCard({ r, t, onTap, rsvped }) {
  const open = r.spots - r.taken;
  const occ = ORBI_OCCASIONS.find(o => o.label === r.occasion) || { dot: t.terracotta };
  return (
    <button
      onClick={onTap}
      style={{
        display: 'block', width: '100%', textAlign: 'left',
        background: t.paper, border: 'none', padding: 0,
        borderRadius: 18, overflow: 'hidden', cursor: 'pointer',
        boxShadow: `0 1px 0 ${t.hairline}, 0 12px 32px -16px rgba(42,31,25,0.18)`,
        fontFamily: ORBI_TYPE.sans, color: t.ink,
        opacity: r.full ? 0.62 : 1,
        transition: 'transform 0.2s, box-shadow 0.2s',
      }}
      onMouseDown={e => e.currentTarget.style.transform = 'scale(0.985)'}
      onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
    >
      <div style={{ position: 'relative', height: 168 }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: `url(${r.img}) center/cover`,
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(20,12,6,0.55) 100%)',
        }} />
        <div style={{ position: 'absolute', top: 14, left: 14, right: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Pill color={'#F4F1F1'} bg="rgba(20,12,6,0.42)" style={{ backdropFilter: 'blur(8px)' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: occ.dot, display: 'inline-block' }} />
            {r.occasion}
          </Pill>
          {rsvped && (
            <Pill color={ORBI_ON} bg={t.terracotta} style={{ fontWeight: 600 }}>
              <span style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic' }}>seat saved</span>
            </Pill>
          )}
        </div>
        <div style={{ position: 'absolute', bottom: 14, left: 14, right: 14, color: '#F4F1F1' }}>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 30, lineHeight: 1.0, letterSpacing: -0.3, textShadow: '0 1px 8px rgba(0,0,0,0.3)' }}>
            {r.restaurant}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 7 }}>
            {(() => { const K = window[ORBI_KIND(r.kind).icon] || IcSeatF; return <K size={13} color={'#F4F1F1'} stroke={1.7} />; })()}
            <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 11, opacity: 0.92, letterSpacing: 0.5, textTransform: 'uppercase' }}>
              {ORBI_KIND(r.kind).label} · {r.neighborhood}
            </span>
          </div>
        </div>
      </div>
      <div style={{ padding: '14px 16px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Avatar src={r.host.img} size={22} />
            <span style={{ fontSize: 13, color: t.inkSoft }}>
              hosted by <span style={{ color: t.ink, fontWeight: 500 }}>{r.host.name}</span>
            </span>
          </div>
          <SeatBar taken={r.taken} spots={r.spots} color={t.terracotta} dimColor={t.inkFaint} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: `1px solid ${t.hairline}`, paddingTop: 12 }}>
          <div>
            <div style={{ fontSize: 16, color: t.ink, fontWeight: 500 }}>
              {r.dateLabel} <span style={{ color: t.inkMuted, fontWeight: 400 }}>{r.dateSub}</span>
            </div>
            <div style={{ fontSize: 13, color: t.inkSoft, marginTop: 2 }}>{r.time}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, color: r.full ? t.inkMuted : t.terracotta, lineHeight: 1 }}>
              {r.full ? 'full' : `${open}`}
            </div>
            <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, color: t.inkMuted, marginTop: 4, letterSpacing: 0.6, textTransform: 'uppercase' }}>
              {r.full ? 'next time' : (open === 1 ? ORBI_KIND(r.kind).open.replace(/s$/, '') + ' open' : ORBI_KIND(r.kind).open + ' open')}
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}

// ─── App state hook ─────────────────────────────────────────────────────
const ORBI_STATE_VERSION = 6;

function useOrbiState() {
  const initial = () => {
    try {
      const saved = JSON.parse(localStorage.getItem('orbi-state') || 'null');
      if (saved && saved.__v === ORBI_STATE_VERSION) return saved;
    } catch {}
    return {
      __v: ORBI_STATE_VERSION,
      screen: 'onboarding',
      onbStep: 0,
      reservations: seedReservations(),
      pastEvents: seedPastEvents(),
      connections: seedConnections(),
      rsvpedIds: ['r2'],
      interestedIds: ['r8', 'n3'],
      selectedId: null,
      newResv: null,
      revealStep: 0,
    };
  };
  const [s, setS] = useState(initial);
  useEffect(() => {
    try { localStorage.setItem('orbi-state', JSON.stringify({ ...s, __v: ORBI_STATE_VERSION })); } catch {}
  }, [s]);
  return [s, setS];
}

// ─── Tab bar ─────────────────────────────────────────────────────────────
function TabBar({ active, onNav, t, dark }) {
  const items = [
    { id: 'mine',     icon: IcCalendar, label: 'My calendar' },
    { id: 'home',     icon: IcFeed,     label: 'Your orbi' },
    { id: 'create',   icon: IcPlus,     label: 'Host',  primary: true },
    { id: 'rankings', icon: window.IcStarboard || IcGrid, label: 'Starboard' },
    { id: 'photos',   icon: IcGrid,     label: 'Memories' },
  ];
  return (
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0,
      paddingBottom: 30, paddingTop: 8,
      background: `linear-gradient(180deg, ${dark ? 'rgba(21,17,13,0)' : 'rgba(241,232,217,0)'} 0%, ${t.bg} 60%)`,
      zIndex: 30,
    }}>
      <div style={{
        margin: '0 16px', padding: '8px 10px',
        background: t.paper,
        borderRadius: 28,
        boxShadow: `0 1px 0 ${t.hairline}, 0 14px 36px -10px rgba(42,31,25,0.18)`,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        {items.map(it => {
          const Icon = it.icon;
          const isActive = active === it.id;
          if (it.primary) {
            return (
              <button key={it.id} onClick={() => onNav('create')}
                style={{
                  width: 48, height: 48, borderRadius: '50%',
                  background: t.ink, color: t.paper,
                  border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', boxShadow: `0 6px 18px -6px ${t.ink}`,
                }}>
                <Icon size={20} stroke={1.8} />
              </button>
            );
          }
          return (
            <button key={it.id} onClick={() => onNav(it.id)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '6px 6px', minWidth: 58, display: 'flex', flexDirection: 'column',
                alignItems: 'center', gap: 3,
                color: isActive ? t.ink : t.inkMuted,
                fontFamily: ORBI_TYPE.sans, fontSize: 10.5,
                letterSpacing: 0.3, fontWeight: 500,
                transition: 'color 0.15s',
              }}>
              <Icon size={22} stroke={isActive ? 2 : 1.5} />
              <span style={{ opacity: isActive ? 1 : 0.7 }}>{it.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Onboarding ──────────────────────────────────────────────────────────
function Onboarding({ step, onNext, onSkip, t }) {
  const panels = [
    {
      kicker: 'welcome to',
      head: 'ORBI',
      sub: 'from mutuals to real connections.',
      body: 'A small, quiet app for the people in your gravitational field. Real plans, in real life — not another timeline.',
      art: ORBI_IMAGES.group1,
    },
    {
      kicker: 'how it works',
      head: 'Open a spot,\nsave a spot.',
      sub: null,
      body: 'Dinner. A round of drinks. A morning run. The match. Post a plan with open spots — your network confirms, no names appear, not even to you. Everyone meets in person.',
      art: ORBI_IMAGES.run,
    },
    {
      kicker: 'one more thing',
      head: 'No likes.\nNo comments.\nNo feed scroll.',
      sub: null,
      body: 'Afterward, ORBI shows you who was there and offers to keep the people you actually clicked with. That’s the whole loop.',
      art: ORBI_IMAGES.group3,
    },
  ];
  const p = panels[step];
  return (
    <div style={{
      position: 'relative', height: '100%', width: '100%',
      background: t.bg, color: t.ink,
      fontFamily: ORBI_TYPE.sans,
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Art frame */}
      <div style={{ position: 'relative', height: 432, margin: '64px 24px 0', borderRadius: 6, overflow: 'hidden', boxShadow: `0 24px 56px -20px rgba(42,31,25,0.45)` }}>
        <div style={{ position: 'absolute', inset: 0, background: `url(${p.art}) center/cover`, transition: 'transform 0.5s' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(20,12,6,0.0) 50%, rgba(20,12,6,0.55) 100%)' }} />
        <div style={{ position: 'absolute', bottom: 18, left: 18, right: 18, color: '#F4F1F1', fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', opacity: 0.78 }}>
          0{step + 1} / 03 · {p.kicker}
        </div>
      </div>
      {/* Copy */}
      <div style={{ padding: '32px 28px 0', flex: 1 }}>
        <div style={{
          fontFamily: ORBI_TYPE.display, fontStyle: 'italic',
          fontSize: step === 0 ? 84 : 38, lineHeight: step === 0 ? 0.95 : 1.05,
          letterSpacing: step === 0 ? -2 : -0.6, color: t.ink, whiteSpace: 'pre-line',
        }}>{p.head}</div>
        {p.sub && (
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, color: t.terracotta, marginTop: 8, lineHeight: 1.2 }}>
            {p.sub}
          </div>
        )}
        <div style={{ marginTop: 22, fontSize: 15.5, lineHeight: 1.55, color: t.inkSoft, maxWidth: 320 }}>
          {p.body}
        </div>
      </div>
      {/* Progress + CTA */}
      <div style={{ padding: '0 28px 56px' }}>
        <div style={{ display: 'flex', gap: 6, marginBottom: 22 }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              flex: 1, height: 2,
              background: i <= step ? t.ink : t.hairline,
              transition: 'background 0.3s',
            }} />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={onSkip}
            style={{ flex: '0 0 auto', padding: '16px 20px', borderRadius: 999, border: `1px solid ${t.divider}`,
              background: 'transparent', color: t.inkSoft, fontFamily: ORBI_TYPE.sans, fontSize: 14, cursor: 'pointer' }}>
            Skip
          </button>
          <button onClick={onNext}
            style={{ flex: 1, padding: '16px 24px', borderRadius: 999, border: 'none',
              background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 500,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            {step < 2 ? 'Continue' : 'Pull up a chair'}
            <IcArrowR size={16} stroke={2} />
          </button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, {
  Pill, SeatBar, ResvCard, useOrbiState, TabBar, Onboarding,
  seedReservations, seedPastEvents, seedConnections,
});
