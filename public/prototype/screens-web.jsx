// ORBI — features from the web app (orbi-web-delta.vercel.app), in the new interface.
// Login (email + password, magic link fallback) · "tell us what you're into" quiz ·
// post a plan (from a TikTok link, spots + minimum ≥3) · Juno · lists ·
// look up a place · memory: tag (accept / blur / decline) + anonymous 1–5 rating.

const { useState: useWS } = React;

// ─── icons ──────────────────────────────────────────────────────────────
const IcPalette = (p) => <I {...p}><path d="M12 3.5a8.5 8.5 0 100 17c1.2 0 1.8-.8 1.8-1.7 0-1.2-1-1.6-1-2.6 0-1 .8-1.7 1.8-1.7h2.2a3.7 3.7 0 003.7-3.7C20.5 6.6 16.7 3.5 12 3.5z"/><circle cx="7.5" cy="11" r="1.1"/><circle cx="10.5" cy="7.3" r="1.1"/><circle cx="15" cy="7.8" r="1.1"/></I>;
const IcSteam   = (p) => <I {...p}><path d="M4 19h16M8 15c-1.5-1.5 1.5-3 0-4.5S9.5 7.5 8 6M12 15c-1.5-1.5 1.5-3 0-4.5S13.5 7.5 12 6M16 15c-1.5-1.5 1.5-3 0-4.5S17.5 7.5 16 6"/></I>;
const IcBook    = (p) => <I {...p}><path d="M4 5.5A1.5 1.5 0 015.5 4H11v15H5.5A1.5 1.5 0 014 17.5v-12zM20 5.5A1.5 1.5 0 0018.5 4H13v15h5.5a1.5 1.5 0 001.5-1.5v-12z"/></I>;
const IcLink    = (p) => <I {...p}><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/></I>;
const IcList    = (p) => <I {...p}><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></I>;
const IcMinus   = (p) => <I {...p}><path d="M5 12h14"/></I>;

// The ORBI mark from the web app — one big planet, three moons.
function OrbiMark({ size = 56, color = '#F4F1F1' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" style={{ display: 'block' }}>
      <circle cx="32" cy="32" r="27" fill="none" stroke={color} strokeOpacity="0.14" />
      <circle cx="32" cy="34" r="11" fill={color} />
      <circle cx="32" cy="13" r="4.5" fill={color} />
      <circle cx="15" cy="44" r="4.5" fill={color} />
      <circle cx="49" cy="44" r="4.5" fill={color} />
    </svg>
  );
}

// Juno — a little astronaut planner.
function JunoAvatar({ size = 44, t }) {
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: t.terracotta, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <svg width={size * 0.7} height={size * 0.7} viewBox="0 0 32 32">
        <circle cx="16" cy="15" r="11" fill="#F4F1F1" />
        <rect x="9" y="10" width="14" height="10" rx="5" fill="#0E0C0D" />
        <circle cx="13" cy="14" r="1.4" fill="#8FA3F5" />
        <path d="M22 4l1.5-2.5" stroke="#F4F1F1" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="24" cy="1.8" r="1.3" fill="#C9D2FA" />
        <rect x="11" y="25" width="10" height="5" rx="2" fill="#F4F1F1" />
      </svg>
    </div>
  );
}

const webInput = (t) => ({
  width: '100%', padding: '15px 16px', borderRadius: 10, border: `1.5px solid ${t.divider}`,
  background: '#0E0C0D', color: '#F4F1F1', fontFamily: ORBI_TYPE.mono, fontSize: 14, outline: 'none',
});
const webLabel = (t) => ({ fontFamily: ORBI_TYPE.mono, fontSize: 12, color: t.ember, margin: '14px 0 7px', display: 'block' });
const pillBtn = (t, primary = true) => ({
  width: '100%', padding: '16px', borderRadius: 999, border: primary ? 'none' : `1px solid ${t.divider}`,
  background: primary ? '#0E0C0D' : 'transparent', color: '#F4F1F1',
  fontFamily: ORBI_TYPE.mono, fontSize: 14, cursor: 'pointer',
});
function BackBar({ t, onBack, title, right = null }) {
  return (
    <div style={{ padding: '58px 16px 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <button onClick={onBack} style={{ width: 38, height: 38, borderRadius: '50%', border: 'none', background: t.surface, color: t.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><IcChevL size={19} /></button>
      <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 11, letterSpacing: 1.2, color: t.inkMuted }}>{title}</div>
      <div style={{ width: 38, display: 'flex', justifyContent: 'flex-end' }}>{right}</div>
    </div>
  );
}

// ─── 1 · LOGIN — email + password, magic link fallback ──────────────────
function LoginScreen({ t, nav, state, setState }) {
  const BX = '#7A1428';
  const [mode, setMode] = useWS('signin');  // signin | signup | magic | forgot | sent | reset
  const [email, setEmail] = useWS('');
  const [pw, setPw] = useWS('');
  const [pw2, setPw2] = useWS('');
  const [err, setErr] = useWS('');
  const accounts = state.accounts || {};
  const okEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);

  const enter = (isNew) => setState(x => ({ ...x, loggedIn: true, email, screen: isNew || !x.prefs ? 'quiz' : 'mine' }));
  const submit = () => {
    setErr('');
    if (!okEmail) return setErr('that doesn’t look like an email.');
    if (mode === 'signin') {
      if (!accounts[email]) return setErr('no account with a password for that email. create one below, or use a sign-in link.');
      if (accounts[email] !== pw) return setErr('wrong email or password.');
      return enter(false);
    }
    if (mode === 'signup' || mode === 'reset') {
      if (pw.length < 8) return setErr('use at least 8 characters.');
      if (pw !== pw2) return setErr('passwords don’t match.');
      setState(x => ({ ...x, accounts: { ...(x.accounts || {}), [email]: pw } }));
      return enter(mode === 'signup');
    }
    if (mode === 'magic' || mode === 'forgot') return setMode(mode === 'magic' ? 'sent' : 'sent-reset');
  };

  const h = { signin: 'sign in here:', signup: 'create your account:', magic: 'email me a link:', forgot: 'reset your password:', reset: 'set a new password:' }[mode];
  const inputStyle = { ...webInput(t), borderColor: 'rgba(143,163,245,0.55)' };

  return (
    <div style={{ height: '100%', background: BX, color: '#F4F1F1', fontFamily: ORBI_TYPE.sans, overflowY: 'auto', padding: '86px 28px 40px', scrollbarWidth: 'none' }}>
      <OrbiMark size={58} />
      <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 76, lineHeight: 0.95, color: '#8FA3F5', marginTop: 26, letterSpacing: -1 }}>orbi</div>
      <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 25, marginTop: 6 }}>from mutuals to real connections.</div>

      {(mode === 'sent' || mode === 'sent-reset') ? (
        <div style={{ marginTop: 40 }}>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 26 }}>check your email.</div>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 12.5, color: '#C9D2FA', marginTop: 10, lineHeight: 1.6 }}>
            we sent a link to {email}. it works once, so open it in this browser.
          </div>
          <button onClick={() => mode === 'sent' ? enter(!accounts[email]) : setMode('reset')} style={{ ...pillBtn(t), marginTop: 22, background: '#8FA3F5', color: '#0E0C0D' }}>
            (prototype) open the link
          </button>
          <button onClick={() => setMode('signin')} style={{ ...pillBtn(t, false), marginTop: 10 }}>back to sign in</button>
        </div>
      ) : (
        <div style={{ marginTop: 36 }}>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 25 }}>
            {mode === 'signin' ? <>already have an account? <span style={{ color: '#8FA3F5' }}>{h}</span></> : <span style={{ color: '#8FA3F5' }}>{h}</span>}
          </div>
          {err && <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 12.5, color: '#C9D2FA', marginTop: 12, lineHeight: 1.5 }}>{err}</div>}

          {mode !== 'reset' && <>
            <label style={webLabel(t)}>email</label>
            <input value={email} onChange={e => setEmail(e.target.value.trim())} type="email" placeholder="you@email.com" style={inputStyle} />
          </>}
          {(mode === 'signin' || mode === 'signup' || mode === 'reset') && <>
            <label style={webLabel(t)}>{mode === 'signin' ? 'password' : 'new password'}</label>
            <input value={pw} onChange={e => setPw(e.target.value)} type="password" placeholder="••••••••" style={inputStyle} onKeyDown={e => e.key === 'Enter' && mode === 'signin' && submit()} />
          </>}
          {(mode === 'signup' || mode === 'reset') && <>
            <label style={webLabel(t)}>confirm password</label>
            <input value={pw2} onChange={e => setPw2(e.target.value)} type="password" placeholder="••••••••" style={inputStyle} />
          </>}

          <button onClick={submit} style={{ ...pillBtn(t), marginTop: 18 }}>
            {{ signin: 'sign in', signup: 'create account', magic: 'send me a sign-in link', forgot: 'send me a reset link', reset: 'save password & sign in' }[mode]}
          </button>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18, fontSize: 14, color: '#C9D2FA' }}>
            {mode === 'signin' && <>
              <button onClick={() => { setErr(''); setMode('forgot'); }} style={linkBtn}>forgot password?</button>
              <button onClick={() => { setErr(''); setMode('magic'); }} style={linkBtn}>or email me a sign-in link</button>
            </>}
            {mode !== 'signin' && <button onClick={() => { setErr(''); setMode('signin'); }} style={linkBtn}>back to sign in with password</button>}
          </div>

          <div style={{ marginTop: 30, fontSize: 14.5, lineHeight: 1.55, color: '#F4F1F1' }}>
            {mode === 'signup'
              ? 'then a friend’s invite puts you in their orbit.'
              : <>new here? <button onClick={() => { setErr(''); setMode('signup'); }} style={{ ...linkBtn, display: 'inline', color: '#8FA3F5' }}>create an account</button> with email and password. a friend’s invite puts you in their orbit.</>}
          </div>
        </div>
      )}
    </div>
  );
}
const linkBtn = { background: 'none', border: 'none', padding: 0, color: 'inherit', font: 'inherit', textAlign: 'left', cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: 3 };

// ─── 2 · QUIZ — tell us what you're into ────────────────────────────────
const ORBI_INTERESTS = [
  ['dinner', 'dinner'], ['drinks', 'drinks'], ['run', 'run club'], ['culture', 'museums & art'], ['wellness', 'sauna & wellness'],
  ['coffee', 'coffee'], ['watch', 'watching sports'], ['study', 'study & networking'],
];
const ORBI_TIMES = ['weekday mornings', 'weekday evenings', 'weekend days', 'weekend nights'];
const ORBI_HOODS = ['West Village', 'Nolita', 'East Village', 'Lower East Side', 'Williamsburg', 'Greenpoint', 'Fort Greene', 'Tribeca'];

function QuizScreen({ t, nav, state, setState }) {
  const prev = state.prefs || { interests: [], times: [], hoods: [] };
  const [step, setStep] = useWS(0);
  const [p, setP] = useWS(prev);
  const steps = [
    { key: 'interests', q: 'what are you into?', opts: ORBI_INTERESTS },
    { key: 'times', q: 'when are you free?', opts: ORBI_TIMES.map(x => [x, x]) },
    { key: 'hoods', q: 'where do you go?', opts: ORBI_HOODS.map(x => [x, x.toLowerCase()]) },
  ];
  const s = steps[step];
  const toggle = (v) => setP(x => ({ ...x, [s.key]: x[s.key].includes(v) ? x[s.key].filter(i => i !== v) : [...x[s.key], v] }));
  const done = () => { setState(x => ({ ...x, prefs: p, screen: 'mine' })); };

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, display: 'flex', flexDirection: 'column', padding: '70px 24px 40px' }}>
      <div style={{ display: 'flex', gap: 6 }}>
        {steps.map((_, i) => <div key={i} style={{ flex: 1, height: 3, borderRadius: 3, background: i <= step ? t.terracotta : t.hairline }} />)}
      </div>
      <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 11, color: t.ember, marginTop: 26 }}>0{step} · tell us what you’re into</div>
      <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 42, lineHeight: 1, marginTop: 8, letterSpacing: -0.8 }}>{s.q}</div>
      <div style={{ fontSize: 13.5, color: t.inkSoft, marginTop: 10, lineHeight: 1.5 }}>pick as many as you like. plans show up in the order that fits you. only you see your answers.</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9, marginTop: 24, alignContent: 'flex-start', flex: 1 }}>
        {s.opts.map(([v, label]) => {
          const on = p[s.key].includes(v);
          const K = s.key === 'interests' ? (window[ORBI_KIND(v).icon] || null) : null;
          return (
            <button key={v} onClick={() => toggle(v)} style={{
              display: 'inline-flex', alignItems: 'center', gap: 7, padding: '11px 15px', borderRadius: 999, cursor: 'pointer',
              border: `1px solid ${on ? t.terracotta : t.divider}`, background: on ? t.terracotta : t.paper,
              color: on ? ORBI_ON : t.ink, fontFamily: ORBI_TYPE.sans, fontSize: 14, fontWeight: 500,
            }}>
              {K && <K size={15} stroke={1.8} color={on ? ORBI_ON : t.terracotta} />}{label}{on && <IcCheck size={13} stroke={2.4} />}
            </button>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        {step > 0 && <button onClick={() => setStep(step - 1)} style={{ padding: '16px 20px', borderRadius: 999, border: `1px solid ${t.divider}`, background: 'transparent', color: t.ink, fontFamily: ORBI_TYPE.sans, fontSize: 14, cursor: 'pointer' }}>back</button>}
        <button onClick={() => step < 2 ? setStep(step + 1) : done()} style={{ flex: 1, padding: '16px', borderRadius: 999, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 500, cursor: 'pointer' }}>
          {step < 2 ? 'next' : 'show me plans'}
        </button>
      </div>
    </div>
  );
}

// ─── 3 · POST A PLAN — from a link, spots + minimum ─────────────────────
const ORBI_DAYS = [['Monday', 'Nov 11'], ['Tuesday', 'Nov 12'], ['Wednesday', 'Nov 13'], ['Thursday', 'Nov 14'], ['Friday', 'Nov 15'], ['Saturday', 'Nov 16'], ['Sunday', 'Nov 17']];
const ORBI_KIND_IMG = () => ({ dinner: ORBI_IMAGES.pasta, drinks: ORBI_IMAGES.bar, run: ORBI_IMAGES.run, watch: ORBI_IMAGES.sports, coffee: ORBI_IMAGES.coffee, culture: ORBI_IMAGES.group7, wellness: ORBI_IMAGES.candle, study: ORBI_IMAGES.brunch });

function Stepper({ t, value, set, min, max, label, sub }) {
  const b = (dis) => ({ width: 36, height: 36, borderRadius: '50%', border: `1px solid ${t.divider}`, background: t.paper, color: dis ? t.inkFaint : t.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: dis ? 'default' : 'pointer' });
  return (
    <div style={{ flex: 1, background: t.paper, borderRadius: 16, padding: '12px 14px' }}>
      <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, color: t.inkMuted }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
        <button onClick={() => value > min && set(value - 1)} style={b(value <= min)}><IcMinus size={15} stroke={2} /></button>
        <span style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 30 }}>{value}</span>
        <button onClick={() => value < max && set(value + 1)} style={b(value >= max)}><IcPlus size={15} stroke={2} /></button>
      </div>
      {sub && <div style={{ fontSize: 11, color: t.inkMuted, marginTop: 6 }}>{sub}</div>}
    </div>
  );
}

function CreatePlanScreen({ t, nav, state, setState }) {
  const d = state.draft || {};
  const [link, setLink] = useWS('');
  const [source, setSource] = useWS(d.source || '');
  const [kind, setKind] = useWS(d.kind || 'dinner');
  const [place, setPlace] = useWS(d.place || '');
  const [hood, setHood] = useWS(d.hood || '');
  const [day, setDay] = useWS(d.day || 'Thursday');
  const [time, setTime] = useWS(d.time || '8:00pm');
  const [price, setPrice] = useWS(d.price || '$$');
  const [spots, setSpots] = useWS(4);
  const [minN, setMin] = useWS(3);
  const [note, setNote] = useWS('');
  const [posted, setPosted] = useWS(null);
  const [copied, setCopied] = useWS(false);
  const [junoWhy, setJunoWhy] = useWS('');
  const [junoRound, setJunoRound] = useWS(0);
  const [junoOpen, setJunoOpen] = useWS(false);
  // "let juno plan it": what you're into (quiz) + what's popular in your orbit → one filled-in plan
  const junoPlan = () => {
    const prefs = state.prefs || { interests: [], times: [], hoods: [] };
    const kinds = prefs.interests.length ? prefs.interests : ['dinner', 'drinks', 'run'];
    const places = ORBI_PLACES.filter(p => !p.activity && kinds.includes(p.kind));
    const trending = [...state.reservations].filter(r => kinds.includes(r.kind) && !r.full).sort((a, b) => (b.interested || 0) - (a.interested || 0));
    const pool = [
      ...places.map(p => ({ kind: p.kind, place: p.name, hood: p.hood, price: p.price, why: `you're into ${ORBI_KIND(p.kind).label}, and it's ${(p.ratings.reduce((s, x) => s + x, 0) / p.ratings.length * 2).toFixed(1)}/10 in your network.` })),
      ...trending.map(r => ({ kind: r.kind, place: r.restaurant, hood: r.neighborhood, price: r.price || '$$', why: `${r.interested} people in your orbit are into it this week.` })),
    ];
    const pick = pool.length ? pool[junoRound % pool.length] : { kind: 'dinner', place: 'Via Carota', hood: 'West Village', price: '$$', why: 'a classic, loved in your network.' };
    const weekend = prefs.times.some(x => x.startsWith('weekend'));
    const days = (prefs.times.includes('weekend days') || prefs.times.includes('weekday mornings'));
    setKind(pick.kind); setPlace(pick.place); setHood(prefs.hoods[0] && !pick.hood ? prefs.hoods[0] : pick.hood);
    setPrice(pick.price || ''); setDay(weekend ? 'Saturday' : 'Thursday'); setTime(days ? '11:00am' : '8:00pm');
    setNote('Juno picked this from what we’re into. Come say hi.'); setSource('');
    setJunoWhy(pick.why); setJunoRound(n => n + 1);
  };

  const fromLink = () => {
    // Prototype: any TikTok / Reel link fills in the place, price and a day.
    setSource(link.match(/@[\w.]+/) ? link.match(/@[\w.]+/)[0] : '@pastagirl.nyc');
    setKind('dinner'); setPlace('Pasta bar'); setHood('West Village'); setPrice('$$'); setDay('Thursday'); setTime('8:00pm');
    setNote('Saw it on TikTok and I’ve been thinking about it all week.');
  };
  const cancel = () => { setState(x => ({ ...x, draft: null })); nav(state.from && state.from !== 'detail' ? state.from : 'mine'); };
  const valid = place.trim().length > 0;
  const post = () => {
    if (!valid) return;
    const id = 'p' + Math.random().toString(36).slice(2, 7);
    const dd = ORBI_DAYS.find(x => x[0] === day);
    const r = {
      id, kind, host: { name: 'You', img: ORBI_IMAGES.p1 }, restaurant: place.trim(), neighborhood: hood || 'Nolita',
      img: ORBI_KIND_IMG()[kind] || ORBI_IMAGES.table2, dateLabel: day, dateSub: dd[1], time,
      spots, taken: 1, min: minN, occasion: 'no plans, no agenda', note: note || 'No pressure, just good company.',
      dist: '0.2 mi', interested: 0, x: 40 + Math.round(Math.random() * 12), y: 44 + Math.round(Math.random() * 14),
      address: hood || 'Nolita', price, mutuals: 14, fromMutuals: true, source,
    };
    setState(x => ({ ...x, reservations: [r, ...x.reservations], rsvpedIds: [...x.rsvpedIds, id], draft: null }));
    setPosted(r);
  };

  if (posted) {
    return (
      <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, padding: '90px 24px 40px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 11, color: t.ember }}>your plan is out</div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 44, lineHeight: 1, marginTop: 8 }}>{posted.restaurant}</div>
        <div style={{ fontSize: 14, color: t.inkSoft, marginTop: 8 }}>{posted.dateLabel} · {posted.time} · {posted.neighborhood}{posted.price ? ` · ${posted.price}` : ''}</div>
        <div style={{ marginTop: 26, background: t.paper, borderRadius: 18, padding: 18 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {Array.from({ length: posted.spots }).map((_, i) => <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: i < posted.taken ? t.terracotta : i < posted.min ? t.surface : t.hairline }} />)}
          </div>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 12, color: t.ink, marginTop: 12 }}>1 of {posted.spots} in · {posted.min - 1} more to confirm</div>
          <div style={{ fontSize: 13, color: t.inkSoft, marginTop: 10, lineHeight: 1.5 }}>
            your mutuals see “someone with 14 mutuals is hosting”, never your name. if it doesn’t reach {posted.min}, it quietly doesn’t happen. nobody gets a no.
          </div>
        </div>
        <div style={{ flex: 1 }} />
        {copied && <div style={{ textAlign: 'center', fontSize: 12.5, color: t.ember, marginBottom: 10 }}>link copied — it’s confirmed when enough friends say “i’m in”.</div>}
        <button onClick={() => { try { navigator.clipboard.writeText('https://orbi.app/p/' + posted.id).catch(() => {}); } catch {} setCopied(true); }} style={{ width: '100%', padding: 16, borderRadius: 999, border: 'none', background: t.terracotta, color: ORBI_ON, fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <IcShare size={16} stroke={2} /> share the link with your mutuals
        </button>
        <button onClick={() => { setState(x => ({ ...x, selectedId: posted.id, from: 'mine' })); nav('detail'); }} style={{ width: '100%', padding: 16, borderRadius: 999, border: `1px solid ${t.divider}`, background: 'transparent', color: t.ink, fontFamily: ORBI_TYPE.sans, fontSize: 14.5, cursor: 'pointer', marginTop: 10 }}>see my plan</button>
      </div>
    );
  }

  const chip = (on) => ({ flexShrink: 0, padding: '9px 13px', borderRadius: 999, cursor: 'pointer', border: `1px solid ${on ? t.terracotta : t.divider}`, background: on ? t.terracotta : t.paper, color: on ? ORBI_ON : t.inkSoft, fontFamily: ORBI_TYPE.sans, fontSize: 13, fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 6 });
  const lab = { fontFamily: ORBI_TYPE.mono, fontSize: 11, color: t.inkMuted, margin: '20px 0 8px' };
  const inp = { width: '100%', padding: '14px 15px', borderRadius: 12, border: `1px solid ${t.divider}`, background: t.paper, color: t.ink, fontFamily: ORBI_TYPE.sans, fontSize: 15, outline: 'none' };

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, display: 'flex', flexDirection: 'column' }}>
      <BackBar t={t} onBack={cancel} title="post a plan" />
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 20px 150px', scrollbarWidth: 'none' }}>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 38, lineHeight: 1, letterSpacing: -0.6 }}>what’s the plan?</div>
        <div style={{ fontSize: 13, color: t.inkSoft, marginTop: 6 }}>any plan, three or more people.</div>

        {/* Juno's pick, after you tapped the floating juno */}
        {junoWhy ? (
          <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 10, background: t.terracotta, color: ORBI_ON, borderRadius: 14, padding: '10px 12px' }}>
            <JunoAvatar t={{ ...t, terracotta: '#0E0C0D' }} size={32} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>juno picked: {place.toLowerCase()}</div>
              <div style={{ fontSize: 11.5, marginTop: 2, lineHeight: 1.35 }}>{junoWhy}</div>
            </div>
            <button onClick={junoPlan} style={{ background: 'none', border: 'none', color: ORBI_ON, fontSize: 12, fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}>another</button>
          </div>
        ) : null}
        {/* From a link */}
        <div style={{ marginTop: 18, background: t.vellum, borderRadius: 16, padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: ORBI_TYPE.mono, fontSize: 11, color: t.ember }}><IcLink size={14} stroke={1.8} /> saw it on tiktok? make it a plan.</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <input value={link} onChange={e => setLink(e.target.value)} placeholder="paste a tiktok or reel link" style={{ ...inp, flex: 1, fontSize: 13, padding: '11px 13px', background: t.bg }} />
            <button onClick={fromLink} style={{ padding: '0 14px', borderRadius: 12, border: 'none', background: t.terracotta, color: ORBI_ON, fontFamily: ORBI_TYPE.sans, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>{link ? 'fill in' : 'paste'}</button>
          </div>
          {source && <div style={{ fontSize: 12, color: t.inkSoft, marginTop: 8 }}>from a tiktok · {source} — orbi filled in the place, price and a day.</div>}
        </div>

        <div style={lab}>kind of plan</div>
        <div style={{ display: 'flex', gap: 7, overflowX: 'auto', scrollbarWidth: 'none' }}>
          {ORBI_KINDS.map(k => { const K = window[k.icon] || IcSeatF; return (
            <button key={k.id} onClick={() => setKind(k.id)} style={chip(kind === k.id)}><K size={14} stroke={1.8} color={kind === k.id ? ORBI_ON : t.terracotta} />{k.label}</button>
          ); })}
        </div>

        <div style={lab}>place or activity</div>
        <input value={place} onChange={e => setPlace(e.target.value)} placeholder="e.g. painting class, Via Carota, the sauna" style={inp} />
        <div style={lab}>neighborhood</div>
        <input value={hood} onChange={e => setHood(e.target.value)} placeholder="e.g. West Village" style={inp} />

        <div style={lab}>day</div>
        <div style={{ display: 'flex', gap: 6 }}>
          {ORBI_DAYS.map(([dname, ds]) => (
            <button key={dname} onClick={() => setDay(dname)} style={{ flex: 1, padding: '9px 0', borderRadius: 12, cursor: 'pointer', border: `1px solid ${day === dname ? t.terracotta : t.divider}`, background: day === dname ? t.terracotta : t.paper, color: day === dname ? ORBI_ON : t.ink }}>
              <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5 }}>{dname.slice(0, 3).toLowerCase()}</div>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 19 }}>{ds.slice(4)}</div>
            </button>
          ))}
        </div>
        <div style={lab}>time · price</div>
        <div style={{ display: 'flex', gap: 7, overflowX: 'auto', scrollbarWidth: 'none' }}>
          {['8:00am', '11:00am', '1:00pm', '5:00pm', '7:00pm', '8:00pm', '9:30pm'].map(x => <button key={x} onClick={() => setTime(x)} style={chip(time === x)}>{x}</button>)}
        </div>
        <div style={{ display: 'flex', gap: 7, marginTop: 8 }}>
          {['free', '$', '$$', '$$$', '$$$$'].map(x => <button key={x} onClick={() => setPrice(x === 'free' ? '' : x)} style={chip((x === 'free' ? '' : x) === price)}>{x}</button>)}
        </div>

        <div style={lab}>who’s in</div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Stepper t={t} label="spots" value={spots} set={(v) => { setSpots(v); if (minN > v) setMin(v); }} min={3} max={12} sub="including you" />
          <Stepper t={t} label="minimum to happen" value={minN} set={setMin} min={3} max={spots} sub="every plan needs 3+" />
        </div>

        <div style={lab}>a line for your mutuals</div>
        <textarea value={note} onChange={e => setNote(e.target.value)} rows={3} placeholder="what’s the vibe?" style={{ ...inp, resize: 'none', fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 17 }} />

        <div style={{ marginTop: 16, display: 'flex', gap: 10, alignItems: 'flex-start', padding: 14, borderRadius: 14, background: t.paper }}>
          <IcLock size={16} color={t.terracotta} />
          <div style={{ fontSize: 12.5, color: t.inkSoft, lineHeight: 1.5 }}>your mutuals rsvp blind. they see “someone with 14 mutuals is hosting”. nobody sees who else is in, not even you.</div>
        </div>
      </div>
      {/* Juno, floating in the corner (like an assistant bubble in a chat app) */}
      <button onClick={() => setJunoOpen(true)} aria-label="ask juno to plan it" style={{ position: 'absolute', right: 18, bottom: 112, zIndex: 20, width: 56, height: 56, borderRadius: '50%', border: 'none', padding: 0, cursor: 'pointer', background: t.terracotta, boxShadow: `0 0 0 5px ${t.terracotta}40, 0 10px 24px -8px rgba(0,0,0,0.7)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <JunoAvatar t={t} size={52} />
      </button>
      {junoOpen ? (
        <div onClick={() => setJunoOpen(false)} style={{ position: 'absolute', inset: 0, zIndex: 40, background: 'rgba(14,12,13,0.55)', display: 'flex', alignItems: 'flex-end' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', background: '#0E0C0D', borderRadius: '26px 26px 0 0', padding: '12px 20px 34px', color: '#F4F1F1', animation: 'orbi-fadein 0.25s' }}>
            <div style={{ width: 36, height: 4, borderRadius: 4, background: 'rgba(244,241,241,0.2)', margin: '0 auto' }} />
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, marginTop: 16 }}>
              <JunoAvatar t={t} size={48} />
              <div style={{ background: '#7A1428', borderRadius: '18px 18px 18px 4px', padding: '11px 15px', fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 21, lineHeight: 1.1 }}>want me to plan it?</div>
            </div>
            <div style={{ fontSize: 13.5, lineHeight: 1.55, color: '#C9B8BC', marginTop: 14 }}>i’ll use what you’re into, your lists and what’s popular in your orbit right now, and fill in the plan. you check it, then post.</div>
            <button onClick={() => { junoPlan(); setJunoOpen(false); }} style={{ width: '100%', marginTop: 18, padding: 15, borderRadius: 999, border: 'none', background: t.terracotta, color: ORBI_ON, fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>plan it for me</button>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 12.5 }}>
              <button onClick={() => { setJunoOpen(false); nav('juno'); }} style={{ background: 'none', border: 'none', color: '#C9B8BC', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>pick the vibe myself</button>
              <button onClick={() => setJunoOpen(false)} style={{ background: 'none', border: 'none', color: '#C9B8BC', cursor: 'pointer', padding: 0 }}>not now</button>
            </div>
            <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, color: '#9C7C84', textAlign: 'center', marginTop: 14 }}>juno suggests experiences, never people.</div>
          </div>
        </div>
      ) : null}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '18px 20px 34px', background: `linear-gradient(180deg, ${t.bg}00, ${t.bg} 35%)` }}>
        <button onClick={post} disabled={!valid} style={{ width: '100%', padding: 17, borderRadius: 999, border: 'none', background: valid ? t.ink : t.surface, color: valid ? t.paper : t.inkMuted, fontFamily: ORBI_TYPE.sans, fontSize: 15.5, fontWeight: 600, cursor: valid ? 'pointer' : 'default' }}>
          {valid ? `post · needs ${minN} to happen` : 'add a place to post'}
        </button>
      </div>
    </div>
  );
}

// ─── places: lists + network scores ─────────────────────────────────────
const ORBI_PLACES = [
  { id: 'pl1', name: 'Via Carota', hood: 'West Village', kind: 'dinner', price: '$$', list: 'restaurants', img: 'table3', ratings: [5, 5, 4, 5, 4, 5, 5, 4, 5], exps: [['birthday dinner', 'oct 28', 4.9], ['dinner with friends', 'nov 10', 4.8], ['saturday dinner', 'sep 14', 4.3]] },
  { id: 'pl2', name: 'Le Crocodile', hood: 'Williamsburg', kind: 'dinner', price: '$$$', list: 'restaurants', img: 'candle', vibe: 'a quiet night', ratings: [5, 4, 5, 5], exps: [['a quiet night', 'oct 2', 4.8], ['date-ish dinner', 'sep 20', 4.6]] },
  { id: 'pl3', name: 'Attaboy', hood: 'Lower East Side', kind: 'drinks', price: '$$', list: 'bars', img: 'bar', ratings: [5, 4, 4, 5, 4], exps: [['friday round', 'nov 1', 4.5], ['birthday drinks', 'oct 12', 4.4]] },
  { id: 'pl4', name: 'Sey Coffee', hood: 'Bushwick', kind: 'coffee', price: '$', list: 'coffee shops', img: 'coffee', ratings: [4, 5, 4], exps: [['sunday coffee', 'oct 27', 4.3]] },
  { id: 'pl5', name: 'McCarren Park', hood: 'Greenpoint', kind: 'run', price: '', list: 'parks', img: 'run', ratings: [5, 5, 4, 5, 5, 4], exps: [['saturday run club', 'nov 9', 4.8], ['easy 5k', 'oct 26', 4.6]] },
  { id: 'pl6', name: 'Bathhouse', hood: 'Williamsburg', kind: 'wellness', price: '$$$', list: 'hidden gems', img: 'candle', ratings: [5, 4], exps: [['sunday sauna', 'nov 3', 4.5]] },
  { id: 'pl7', name: 'The Met', hood: 'Upper East Side', kind: 'culture', price: '$', list: 'hidden gems', img: 'group7', ratings: [5, 5, 5, 4], exps: [['a visit to the met', 'oct 19', 4.8]] },
  { id: 'pl8', name: 'Running', hood: 'every run in your network', kind: 'run', price: '', list: null, img: 'park', activity: true, ratings: [5, 4, 5, 5, 4, 4, 5], exps: [['hudson river run', 'nov 6', 4.7], ['saturday run club', 'nov 9', 4.8]] },
  { id: 'pl9', name: 'Bar Pisellino', hood: 'West Village', kind: 'drinks', price: '$$', list: 'bars', img: 'cocktail', ratings: [5, 4], exps: [['after-work negroni', 'oct 30', 4.5]] },
];
const avg = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1);

// ─── 4 · JUNO — nobody can decide? ask juno. ────────────────────────────
function JunoScreen({ t, nav, state, setState }) {
  const [size, setSize] = useWS('small');
  const [budget, setBudget] = useWS('$$');
  const [when, setWhen] = useWS('night');
  const [cat, setCat] = useWS('food');
  const [hood, setHood] = useWS('Williamsburg');
  const [idx, setIdx] = useWS(-1);
  const [tab, setTab] = useWS('ask');
  const lists = state.lists || ORBI_PLACES.filter(p => p.list).map(p => p.id);
  const catKinds = { food: ['dinner', 'coffee'], drinks: ['drinks'], culture: ['culture'], sport: ['run', 'watch'], wellness: ['wellness'] };

  const score = (p) => (catKinds[cat].includes(p.kind) ? 3 : 0) + (p.hood === hood ? 2 : 0) + (p.price === budget ? 1 : 0) + (lists.includes(p.id) ? 1 : 0) + avg(p.ratings) / 5;
  const ranked = ORBI_PLACES.filter(p => !p.activity).sort((a, b) => score(b) - score(a));
  const pick = idx >= 0 ? ranked[idx % ranked.length] : null;
  const ask = () => setIdx(i => i + 1);

  const makePlan = () => {
    setState(x => ({ ...x, draft: { kind: pick.kind, place: pick.name, hood: pick.hood, price: pick.price, day: 'Thursday', time: when === 'night' ? '7:00pm' : '11:00am' }, from: 'juno' }));
    nav('create');
  };
  const row = (label, opts, val, set) => (
    <div style={{ marginTop: 14 }}>
      <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, color: t.inkMuted, marginBottom: 7 }}>{label}</div>
      <div style={{ display: 'flex', gap: 7, overflowX: 'auto', scrollbarWidth: 'none' }}>
        {opts.map(o => <button key={o} onClick={() => { set(o); }} style={{ flexShrink: 0, padding: '8px 13px', borderRadius: 999, border: `1px solid ${val === o ? t.terracotta : t.divider}`, background: val === o ? t.terracotta : t.paper, color: val === o ? ORBI_ON : t.inkSoft, fontFamily: ORBI_TYPE.sans, fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>{o.toLowerCase()}</button>)}
      </div>
    </div>
  );
  const listNames = ['coffee shops', 'bars', 'restaurants', 'parks', 'hidden gems'];

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, display: 'flex', flexDirection: 'column' }}>
      <BackBar t={t} onBack={() => nav('home')} title="juno" />
      <div style={{ display: 'flex', gap: 6, padding: '4px 20px 0' }}>
        {[['ask', 'ask juno'], ['lists', 'your lists']].map(([id, l]) => (
          <button key={id} onClick={() => setTab(id)} style={{ flex: 1, padding: '9px', borderRadius: 999, border: 'none', background: tab === id ? t.ink : t.surface, color: tab === id ? t.paper : t.inkSoft, fontFamily: ORBI_TYPE.sans, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>{l}</button>
        ))}
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px 40px', scrollbarWidth: 'none' }}>
        {tab === 'ask' ? <>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <JunoAvatar t={t} size={48} />
            <div style={{ background: t.paper, borderRadius: '18px 18px 18px 4px', padding: '12px 15px', fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 21, lineHeight: 1.15 }}>hi, i’m juno. what’s the vibe?</div>
          </div>
          {row('size', ['small', 'medium', 'big'], size, setSize)}
          {row('budget', ['$', '$$', '$$$', '$$$$'], budget, setBudget)}
          {row('day or night', ['day', 'night'], when, setWhen)}
          {row('what', ['food', 'drinks', 'culture', 'sport', 'wellness'], cat, setCat)}
          {row('neighborhood', ['Williamsburg', 'West Village', 'Lower East Side', 'Greenpoint', 'Upper East Side'], hood, setHood)}
          <button onClick={ask} style={{ width: '100%', marginTop: 20, padding: 15, borderRadius: 999, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>{pick ? 'another idea' : 'ask juno'}</button>

          {pick && (
            <div key={pick.id + idx} style={{ marginTop: 16, background: t.paper, borderRadius: 20, overflow: 'hidden', animation: 'orbi-fadein 0.3s' }}>
              <div style={{ height: 130, background: `${t.surface} url(${ORBI_IMAGES[pick.img]}) center/cover` }} />
              <div style={{ padding: 16 }}>
                <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1, color: t.terracotta }}>{lists.includes(pick.id) ? 'FROM YOUR LISTS' : 'LOVED IN YOUR NETWORK'} · {(pick.vibe || `a ${size} ${when}`).toUpperCase()}</div>
                <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 30, lineHeight: 1, marginTop: 6 }}>{pick.name.toLowerCase()}</div>
                <div style={{ fontSize: 13, color: t.inkSoft, marginTop: 6 }}>{pick.hood.toLowerCase()} · {pick.price || 'free'} · thu {when === 'night' ? '7pm' : '11am'} · {(avg(pick.ratings) * 2).toFixed(1)}/10 from {pick.ratings.length} people</div>
                <div style={{ fontSize: 13, color: t.ink, marginTop: 10, lineHeight: 1.5 }}>
                  {lists.includes(pick.id) ? 'it’s on your list, ' : ''}it’s loved in your network, and it fits a {size}, {when === 'night' ? 'slow night' : 'easy day'} {cat === 'food' ? 'out' : `of ${cat}`}.
                </div>
                <button onClick={makePlan} style={{ width: '100%', marginTop: 14, padding: 14, borderRadius: 999, border: 'none', background: t.terracotta, color: ORBI_ON, fontFamily: ORBI_TYPE.sans, fontSize: 14.5, fontWeight: 600, cursor: 'pointer' }}>make it a plan</button>
              </div>
            </div>
          )}
          <div style={{ textAlign: 'center', fontFamily: ORBI_TYPE.mono, fontSize: 10.5, color: t.inkMuted, marginTop: 18 }}>juno suggests experiences, never people.</div>
        </> : <>
          <div style={{ fontSize: 13, color: t.inkSoft, lineHeight: 1.5 }}>save coffee shops, bars, restaurants, parks and hidden gems. juno uses them. only you see them.</div>
          <div style={{ display: 'flex', gap: 7, marginTop: 12, flexWrap: 'wrap' }}>
            {['tiktok', 'instagram', 'notes'].map(s => (
              <button key={s} onClick={() => setState(x => ({ ...x, lists: Array.from(new Set([...(x.lists || lists), 'pl7', 'pl6'])) }))} style={{ padding: '8px 12px', borderRadius: 999, border: `1px dashed ${t.terracotta}`, background: 'transparent', color: t.terracotta, fontFamily: ORBI_TYPE.sans, fontSize: 12.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}><IcPlus size={13} stroke={2} /> import from {s}</button>
            ))}
          </div>
          {listNames.map(ln => {
            const items = ORBI_PLACES.filter(p => p.list === ln);
            return (
              <div key={ln} style={{ marginTop: 18 }}>
                <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 21 }}>{ln} <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 11, color: t.inkMuted, fontStyle: 'normal' }}>{items.filter(p => lists.includes(p.id)).length}</span></div>
                {items.map(p => {
                  const on = lists.includes(p.id);
                  return (
                    <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 0', borderBottom: `1px solid ${t.hairline}` }}>
                      <div style={{ width: 42, height: 42, borderRadius: 10, background: `${t.surface} url(${ORBI_IMAGES[p.img]}) center/cover` }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>{p.name}</div>
                        <div style={{ fontSize: 12, color: t.inkMuted }}>{p.hood} · {p.price || 'free'}</div>
                      </div>
                      <button onClick={() => setState(x => { const cur = x.lists || lists; return { ...x, lists: on ? cur.filter(i => i !== p.id) : [...cur, p.id] }; })} style={{ background: 'none', border: 'none', cursor: 'pointer', color: on ? t.terracotta : t.inkFaint }}>
                        {on ? <IcStarF size={19} /> : <IcStar size={19} stroke={1.6} />}
                      </button>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </>}
      </div>
    </div>
  );
}

// ─── 5 · SEARCH — look up a place or an activity ────────────────────────
function SearchScreen({ t, nav, state, setState }) {
  const [q, setQ] = useWS('');
  const [open, setOpen] = useWS('pl1');
  const ql = q.toLowerCase();
  const places = ORBI_PLACES.filter(p => !ql || p.name.toLowerCase().includes(ql) || p.hood.toLowerCase().includes(ql) || p.kind.includes(ql));
  const plans = state.reservations.filter(r => ql && (r.restaurant.toLowerCase().includes(ql) || r.neighborhood.toLowerCase().includes(ql) || ORBI_KIND(r.kind).label.includes(ql)));
  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, display: 'flex', flexDirection: 'column' }}>
      <BackBar t={t} onBack={() => nav(state.from && !['search', 'detail'].includes(state.from) ? state.from : 'home')} title="search" />
      <div style={{ padding: '6px 20px 10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: t.paper, borderRadius: 14, padding: '0 14px', border: `1px solid ${t.divider}` }}>
          <IcSearch size={17} color={t.inkMuted} />
          <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="look up a place or an activity" style={{ flex: 1, padding: '14px 0', border: 'none', background: 'transparent', color: t.ink, fontFamily: ORBI_TYPE.sans, fontSize: 15, outline: 'none' }} />
          {q && <button onClick={() => setQ('')} style={{ background: 'none', border: 'none', color: t.inkMuted, cursor: 'pointer' }}><IcX size={16} /></button>}
        </div>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 20px 40px', scrollbarWidth: 'none' }}>
        {plans.length > 0 && <>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, color: t.inkMuted, margin: '8px 0 6px' }}>plans this week</div>
          {plans.map(r => (
            <button key={r.id} onClick={() => { setState(x => ({ ...x, selectedId: r.id, from: 'search' })); nav('detail'); }} style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '8px 0', background: 'none', border: 'none', borderBottom: `1px solid ${t.hairline}`, color: t.ink, cursor: 'pointer', textAlign: 'left' }}>
              <div style={{ width: 42, height: 42, borderRadius: 10, background: `${t.surface} url(${r.img}) center/cover` }} />
              <div style={{ flex: 1 }}><div style={{ fontSize: 14, fontWeight: 500 }}>{r.restaurant}</div><div style={{ fontSize: 12, color: t.inkMuted }}>{whenLabel(r)} · {r.neighborhood}</div></div>
              <IcChevR size={16} color={t.inkMuted} />
            </button>
          ))}
        </>}
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, color: t.inkMuted, margin: '14px 0 6px' }}>in your network</div>
        {places.map(p => {
          const n = p.ratings.length, a = avg(p.ratings), isOpen = open === p.id;
          return (
            <div key={p.id} style={{ background: t.paper, borderRadius: 16, marginBottom: 10, overflow: 'hidden' }}>
              <button onClick={() => setOpen(isOpen ? null : p.id)} style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: 12, background: 'none', border: 'none', color: t.ink, cursor: 'pointer', textAlign: 'left' }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: `${t.surface} url(${ORBI_IMAGES[p.img]}) center/cover` }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 21, lineHeight: 1 }}>{p.name.toLowerCase()}</div>
                  <div style={{ fontSize: 12, color: t.inkMuted, marginTop: 3 }}>{p.hood.toLowerCase()}{p.price ? ` · ${p.price}` : ''}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  {n >= 3 ? <><span style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 28, color: t.terracotta }}>{(a * 2).toFixed(1)}</span><span style={{ fontSize: 11, color: t.inkMuted }}>/10</span></>
                    : <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, color: t.inkMuted }}>needs 3 rankings</span>}
                  <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, color: t.inkMuted }}>{n} rankings · {p.exps.length} exp.</div>
                </div>
              </button>
              {isOpen && (
                <div style={{ padding: '0 14px 12px' }}>
                  {p.exps.map(([name, date, s]) => (
                    <div key={name} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: `1px solid ${t.hairline}`, fontSize: 13 }}>
                      <span>{name} <span style={{ color: t.inkMuted }}>· {date}</span></span>
                      <span style={{ fontFamily: ORBI_TYPE.mono, color: t.terracotta }}>{(s * 2).toFixed(1)}</span>
                    </div>
                  ))}
                  <div style={{ fontSize: 11.5, color: t.inkMuted, marginTop: 6 }}>scores from people one step from you who were there. never who went.</div>
                  <button onClick={() => { setState(x => ({ ...x, draft: { kind: p.kind, place: p.name, hood: p.activity ? '' : p.hood, price: p.price }, from: 'search' })); nav('create'); }} style={{ width: '100%', marginTop: 10, padding: 12, borderRadius: 999, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }}>make it a plan</button>
                </div>
              )}
            </div>
          );
        })}
        {places.length === 0 && plans.length === 0 && <div style={{ fontSize: 13, color: t.inkSoft, padding: '20px 0' }}>nothing yet in your network. be the first to make it a plan.</div>}
      </div>
    </div>
  );
}

// ─── 6 · MEMORY — tag who was there + rate the experience ───────────────
function RateScreen({ t, nav, state, setState }) {
  const ev = state.pastEvents[0];
  const mem = (state.memory || {})[ev.id] || {};
  const [photo, setPhoto] = useWS(0);
  const [justRanked, setJustRanked] = useWS(false);
  const myTag = mem.myTag || null;        // accept | blur | decline
  const myRating = mem.rating || 0;
  const others = 2;                       // people who already rated (anonymous)
  const rated = others + (myRating ? 1 : 0);
  const otherScores = [9.1, 7.8];         // other attendees' scores, 0–10, anonymous
  const score = myRating ? avg([...otherScores, myRating]) : null;
  const set = (patch) => setState(x => ({ ...x, memory: { ...(x.memory || {}), [ev.id]: { ...((x.memory || {})[ev.id] || {}), ...patch } } }));
  const tagStatus = { u1: 'accepted', u2: 'blurred', u3: 'accepted' };

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, display: 'flex', flexDirection: 'column' }}>
      <BackBar t={t} onBack={() => nav(['mine', 'home', 'rankings', 'photos'].includes(state.from) ? state.from : 'mine')} title="a memory" />
      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 20px 40px', scrollbarWidth: 'none' }}>
        <div style={{ position: 'relative', height: 250, borderRadius: 20, overflow: 'hidden', background: `${t.surface} url(${ev.photos[photo]}) center/cover` }}>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,0.7))' }} />
          <div style={{ position: 'absolute', top: 12, right: 12, padding: '4px 9px', borderRadius: 999, background: 'rgba(0,0,0,0.5)', color: '#F4F1F1', fontFamily: ORBI_TYPE.mono, fontSize: 11 }}>{photo + 1}/{ev.photos.length}</div>
          <button onClick={() => setPhoto((photo + 1) % ev.photos.length)} style={{ position: 'absolute', inset: 0, background: 'transparent', border: 'none', cursor: 'pointer' }} />
          <div style={{ position: 'absolute', left: 16, bottom: 14, color: '#F4F1F1', pointerEvents: 'none' }}>
            <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 11, opacity: 0.85 }}>{ev.date.toLowerCase()} · {ev.occasion}</div>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 36, lineHeight: 1 }}>{ev.restaurant.toLowerCase()}</div>
          </div>
        </div>

        {/* You were tagged */}
        <div style={{ marginTop: 16, background: t.paper, borderRadius: 16, padding: 14 }}>
          <div style={{ fontSize: 13.5, fontWeight: 500 }}>{myTag ? 'your tag' : 'you were tagged in this memory'}</div>
          <div style={{ fontSize: 12, color: t.inkMuted, marginTop: 2 }}>seen by your network and the networks of everyone tagged. no likes, no comments.</div>
          <div style={{ display: 'flex', gap: 7, marginTop: 12 }}>
            {[['accept', 'accept'], ['blur', 'blur my face'], ['decline', 'decline']].map(([id, l]) => (
              <button key={id} onClick={() => set({ myTag: id })} style={{ flex: 1, padding: '10px 4px', borderRadius: 999, border: `1px solid ${myTag === id ? t.terracotta : t.divider}`, background: myTag === id ? t.terracotta : 'transparent', color: myTag === id ? ORBI_ON : t.ink, fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 500, cursor: 'pointer' }}>{l}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
            {ev.attendees.filter(a => a.id !== 'me').map(a => (
              <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: t.inkSoft }}>
                <div style={{ filter: tagStatus[a.id] === 'blurred' ? 'blur(3px)' : 'none' }}><Avatar src={a.img} size={24} /></div>
                {tagStatus[a.id] === 'blurred' ? 'face blurred' : a.name.split(' ')[0]}
              </div>
            ))}
          </div>
        </div>

        {/* Rank the experience against your other plans of the same type */}
        <div style={{ marginTop: 12, background: t.paper, borderRadius: 16, padding: 14 }}>
          <div style={{ fontSize: 13.5, fontWeight: 500 }}>rank it among your dinners</div>
          <div style={{ fontSize: 12, color: t.inkMuted, marginTop: 2, marginBottom: 14 }}>only people who were there can rank it. anonymous. you rank the experience, never the people.</div>
          {mem.rankDone && !justRanked ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <ScoreBubble t={t} score={mem.rating} bucket={mem.rating >= 6.8 ? 'loved' : mem.rating >= 3.4 ? 'fine' : 'meh'} size={50} />
              <div style={{ flex: 1, fontSize: 13, color: t.inkSoft }}>ranked. you can move it anytime on your starboard.</div>
            </div>
          ) : (
            <RankFlow t={t} kind="dinner" state={state} setState={setState}
              item={{ id: 'mem-' + ev.id, name: ev.restaurant, hood: ev.neighborhood, img: ev.photos[0] }}
              onDone={(s) => { setJustRanked(true); set({ rating: s, rankDone: true }); }} />
          )}
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${t.hairline}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            {rated >= 3 && score ? (
              <div><span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, color: t.inkMuted }}>network score </span><span style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 30, color: t.terracotta }}>{score.toFixed(1)}</span><span style={{ color: t.inkMuted, fontSize: 12 }}> · {rated} people</span></div>
            ) : (
              <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 11, color: t.inkMuted }}>{rated} of 3 ranked · network score shows at 3</div>
            )}
            <button onClick={() => { setState(x => ({ ...x, from: 'home', rankKind: 'dinner' })); nav('rankings'); }} style={{ background: 'none', border: 'none', color: t.terracotta, fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}>starboard →</button>
          </div>
        </div>

        {/* People you just met → keep them in your orbit */}
        {(() => {
          const met = ev.attendees.filter(a => a.id !== 'me');
          const answered = Object.keys(state.seeAgain || {}).length > 0;
          return (
            <button onClick={() => nav('connect')} style={{ marginTop: 12, width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, border: 'none', background: t.terracotta, color: ORBI_ON, cursor: 'pointer', textAlign: 'left', fontFamily: ORBI_TYPE.sans }}>
              <div style={{ display: 'flex', flexShrink: 0 }}>
                {met.slice(0, 3).map((a, i) => (
                  <div key={a.id} style={{ marginLeft: i ? -10 : 0, borderRadius: '50%', boxShadow: `0 0 0 2px ${t.terracotta}` }}><Avatar src={a.img} size={34} /></div>
                ))}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>people you just met</div>
                <div style={{ fontSize: 12, marginTop: 2 }}>{answered ? 'see who you’d keep in your orbit' : 'wanna add someone new to your orbit?'}</div>
              </div>
              <IcChevR size={16} />
            </button>
          );
        })()}
      </div>
    </div>
  );
}

// ─── Explore extras: Juno + memory prompt cards ─────────────────────────
function ExplorePrompts({ t, nav, state }) {
  const ev = state.pastEvents[0];
  const rated = ((state.memory || {})[ev.id] || {}).rankDone;
  return (
    <div style={{ display: 'flex', gap: 10, padding: '18px 18px 0' }}>
      <button onClick={() => nav('juno')} style={{ flex: 1.2, display: 'flex', alignItems: 'center', gap: 10, padding: 12, borderRadius: 18, border: 'none', background: t.terracotta, color: ORBI_ON, cursor: 'pointer', textAlign: 'left' }}>
        <JunoAvatar t={{ ...t, terracotta: '#0E0C0D' }} size={38} />
        <div>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 18, lineHeight: 1 }}>can’t decide?</div>
          <div style={{ fontSize: 11.5, marginTop: 3, fontWeight: 600 }}>ask juno →</div>
        </div>
      </button>
      <button onClick={() => nav('rate')} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, padding: 12, borderRadius: 18, border: 'none', background: t.paper, color: t.ink, cursor: 'pointer', textAlign: 'left' }}>
        <div style={{ width: 38, height: 38, borderRadius: 10, background: `${t.surface} url(${ev.photos[0]}) center/cover`, flexShrink: 0 }} />
        <div>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 18, lineHeight: 1 }}>{ev.restaurant.toLowerCase()}</div>
          <div style={{ fontSize: 11.5, marginTop: 3, color: t.terracotta, fontWeight: 600 }}>{rated ? 'see the memory' : 'how was it? rank it'}</div>
        </div>
      </button>
    </div>
  );
}

Object.assign(window, {
  IcPalette, IcSteam, IcBook, IcLink, IcList, IcMinus, OrbiMark, JunoAvatar,
  LoginScreen, QuizScreen, CreatePlanScreen, JunoScreen, SearchScreen, RateScreen, ExplorePrompts, ORBI_PLACES,
});
