// ORBI brand artboards — logo, palette, type, iconography, voice.
// Each is a self-contained tile suitable for a design-canvas artboard.

const t = window.ORBI_LIGHT;
const td = window.ORBI_DARK;

// Shared frame primitive
const Specimen = ({ w = 340, h = 540, theme = t, label, sub, children, style = {} }) => (
  <div style={{
    width: w, height: h, background: theme.bg, color: theme.ink,
    fontFamily: ORBI_TYPE.sans, position: 'relative', overflow: 'hidden',
    ...style,
  }}>
    {label && (
      <div style={{
        position: 'absolute', top: 22, left: 24, right: 24,
        display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1.4, textTransform: 'uppercase',
        color: theme.inkMuted, zIndex: 2,
      }}>
        <span>{label}</span>
        {sub && <span>{sub}</span>}
      </div>
    )}
    {children}
  </div>
);

// ─── Logo 01 · Editorial wordmark ────────────────────────────────────────
function Logo01() {
  return (
    <Specimen label="01 · the wordmark" sub="editorial">
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 132, lineHeight: 0.85, color: t.ink, letterSpacing: -4 }}>
          ORBI
        </div>
        <div style={{ marginTop: 28, fontFamily: ORBI_TYPE.mono, fontSize: 10.5, color: t.inkSoft, letterSpacing: 2, textTransform: 'uppercase' }}>
          — from mutuals to real connections —
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 22, left: 24, right: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: ORBI_TYPE.mono, fontSize: 9.5, color: t.inkMuted, letterSpacing: 0.6 }}>
        <span>Instrument Serif Italic · -4 tracking</span>
        <span>{'#'}2A1F19</span>
      </div>
    </Specimen>
  );
}

// ─── Logo 02 · Orbit symbol + wordmark ──────────────────────────────────
function Logo02() {
  return (
    <Specimen label="02 · the orbit mark" sub="symbol + word">
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <svg width="180" height="180" viewBox="0 0 180 180">
          <circle cx="90" cy="90" r="78" fill="none" stroke={t.ink} strokeWidth="1.4" />
          <circle cx="90" cy="90" r="56" fill="none" stroke={t.ink} strokeWidth="1.4" opacity="0.4" />
          <circle cx="90" cy="90" r="14" fill={t.terracotta} />
          <circle cx="168" cy="90" r="5" fill={t.ink} />
        </svg>
        <div style={{ marginTop: 18, fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 68, lineHeight: 0.9, letterSpacing: -2, color: t.ink }}>
          ORBI
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 22, left: 24, right: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: ORBI_TYPE.mono, fontSize: 9.5, color: t.inkMuted, letterSpacing: 0.6 }}>
        <span>concentric orbit · single guest</span>
        <span>lockup</span>
      </div>
    </Specimen>
  );
}

// ─── Logo 03 · The empty seat ────────────────────────────────────────────
function Logo03() {
  return (
    <Specimen label="03 · the empty seat" sub="iconographic">
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ position: 'relative', width: 200, height: 130, marginBottom: 14 }}>
          {/* The chair-as-O */}
          <svg viewBox="0 0 220 140" width="220" height="140">
            {/* arc top */}
            <path d="M 30 70 A 80 60 0 0 1 190 70" fill="none" stroke={t.ink} strokeWidth="6" strokeLinecap="round" />
            {/* arc bottom */}
            <path d="M 30 70 A 80 60 0 0 0 190 70" fill="none" stroke={t.ink} strokeWidth="6" strokeLinecap="round" />
            {/* terracotta dot — the singular open seat */}
            <circle cx="110" cy="70" r="8" fill={t.terracotta} />
          </svg>
        </div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 72, lineHeight: 0.9, letterSpacing: -2, color: t.ink }}>
          <span>O</span><span style={{ position: 'relative', display: 'inline-block' }}>
            R
            <span style={{ position: 'absolute', top: '52%', left: '50%', width: 6, height: 6, background: t.terracotta, borderRadius: '50%', transform: 'translate(-50%, -50%)' }} />
          </span><span>BI</span>
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 22, left: 24, right: 24, display: 'flex', justifyContent: 'space-between', fontFamily: ORBI_TYPE.mono, fontSize: 9.5, color: t.inkMuted, letterSpacing: 0.6 }}>
        <span>open seat motif · monogram</span>
        <span>{'#'}B8553A</span>
      </div>
    </Specimen>
  );
}

// ─── Logo 04 · Converging paths ──────────────────────────────────────────
function Logo04() {
  return (
    <Specimen label="04 · converging paths" sub="kinetic">
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <svg width="200" height="120" viewBox="0 0 200 120" style={{ marginBottom: 16 }}>
          {[0, 1, 2, 3].map(i => (
            <path key={i} d={`M ${i * 50 + 4} 14 Q ${i * 50 + 4} 64, 100 60`} fill="none" stroke={t.ink} strokeWidth="1.2" opacity={0.32 + i * 0.04} />
          ))}
          {[0, 1, 2, 3].map(i => (
            <path key={i} d={`M ${i * 50 + 4} 106 Q ${i * 50 + 4} 56, 100 60`} fill="none" stroke={t.ink} strokeWidth="1.2" opacity={0.32 + i * 0.04} />
          ))}
          <circle cx="100" cy="60" r="9" fill={t.terracotta} />
        </svg>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 64, lineHeight: 0.9, letterSpacing: -1.8, color: t.ink }}>
          ORBI
        </div>
        <div style={{ marginTop: 12, fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 16, color: t.terracotta }}>
          everyone meets at the table.
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 22, left: 24, right: 24, display: 'flex', justifyContent: 'space-between', fontFamily: ORBI_TYPE.mono, fontSize: 9.5, color: t.inkMuted, letterSpacing: 0.6 }}>
        <span>strangers → same table</span>
        <span>animated mark</span>
      </div>
    </Specimen>
  );
}

// ─── Color palette · Nolita (primary) ──────────────────────────────────
function PaletteLight() {
  // Reads live from window.ORBI_LIGHT so it reflects whichever palette is active.
  const surfaces = [
    { name: 'midnight', hex: ORBI_LIGHT.bg.slice(1).toUpperCase(),       v: ORBI_LIGHT.bg },
    { name: 'walnut',   hex: ORBI_LIGHT.bgSoft.slice(1).toUpperCase(),   v: ORBI_LIGHT.bgSoft },
    { name: 'paper',    hex: ORBI_LIGHT.paper.slice(1).toUpperCase(),    v: ORBI_LIGHT.paper },
    { name: 'vellum',   hex: ORBI_LIGHT.vellum.slice(1).toUpperCase(),   v: ORBI_LIGHT.vellum },
  ];
  const inks = [
    { name: 'cream',    hex: ORBI_LIGHT.ink.slice(1).toUpperCase(),      v: ORBI_LIGHT.ink },
    { name: 'oat',      hex: ORBI_LIGHT.inkSoft.slice(1).toUpperCase(),  v: ORBI_LIGHT.inkSoft },
    { name: 'pebble',   hex: ORBI_LIGHT.inkMuted.slice(1).toUpperCase(), v: ORBI_LIGHT.inkMuted },
  ];
  const accents = [
    { name: 'accent',     hex: ORBI_LIGHT.terracotta.slice(1).toUpperCase(), v: ORBI_LIGHT.terracotta, role: 'primary' },
    { name: 'emphasis',   hex: ORBI_LIGHT.ember.slice(1).toUpperCase(),      v: ORBI_LIGHT.ember,      role: 'emphasis' },
    { name: 'honey',      hex: ORBI_LIGHT.gold.slice(1).toUpperCase(),       v: ORBI_LIGHT.gold,       role: 'metal' },
    { name: 'mustard',    hex: ORBI_LIGHT.olive.slice(1).toUpperCase(),      v: ORBI_LIGHT.olive,      role: 'secondary' },
  ];
  return (
    <Specimen w={420} h={560} label="palette · the system" sub="primary" theme={ORBI_LIGHT}>
      <div style={{ padding: '60px 28px 28px', height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 28, color: ORBI_LIGHT.ink, letterSpacing: -0.4, lineHeight: 1, marginBottom: 4 }}>
          friday at eight.
        </div>
        <div style={{ fontSize: 12.5, color: ORBI_LIGHT.inkSoft, marginBottom: 22 }}>
          Warm near-black. Aged cream. One accent that&rsquo;s the light at the back of the room.
        </div>
        <SwatchRow label="surfaces" items={surfaces} t={ORBI_LIGHT} />
        <SwatchRow label="text" items={inks} t={ORBI_LIGHT} />
        <SwatchRow label="accents" items={accents} t={ORBI_LIGHT} large />
      </div>
    </Specimen>
  );
}

// ─── Color palette · Dark (deeper) ──────────────────────────────────────
function PaletteDark() {
  const surfaces = [
    { name: 'midnight', hex: ORBI_DARK.bg.slice(1).toUpperCase(),       v: ORBI_DARK.bg },
    { name: 'walnut',   hex: ORBI_DARK.bgSoft.slice(1).toUpperCase(),   v: ORBI_DARK.bgSoft },
    { name: 'surface',  hex: ORBI_DARK.surface.slice(1).toUpperCase(),  v: ORBI_DARK.surface },
    { name: 'paper',    hex: ORBI_DARK.paper.slice(1).toUpperCase(),    v: ORBI_DARK.paper },
  ];
  const inks = [
    { name: 'cream',    hex: ORBI_DARK.ink.slice(1).toUpperCase(),      v: ORBI_DARK.ink },
    { name: 'oat',      hex: ORBI_DARK.inkSoft.slice(1).toUpperCase(),  v: ORBI_DARK.inkSoft },
    { name: 'pebble',   hex: ORBI_DARK.inkMuted.slice(1).toUpperCase(), v: ORBI_DARK.inkMuted },
  ];
  const accents = [
    { name: 'accent',     hex: ORBI_DARK.terracotta.slice(1).toUpperCase(), v: ORBI_DARK.terracotta, role: 'primary' },
    { name: 'emphasis',   hex: ORBI_DARK.ember.slice(1).toUpperCase(),      v: ORBI_DARK.ember,      role: 'emphasis' },
    { name: 'honey',      hex: ORBI_DARK.gold.slice(1).toUpperCase(),       v: ORBI_DARK.gold,       role: 'metal' },
    { name: 'mustard',    hex: ORBI_DARK.olive.slice(1).toUpperCase(),      v: ORBI_DARK.olive,      role: 'secondary' },
  ];
  return (
    <Specimen w={420} h={560} theme={ORBI_DARK} label="palette · dark" sub="the last table">
      <div style={{ padding: '60px 28px 28px', height: '100%' }}>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 28, color: ORBI_DARK.ink, letterSpacing: -0.4, lineHeight: 1, marginBottom: 4 }}>
          after the last guest.
        </div>
        <div style={{ fontSize: 12.5, color: ORBI_DARK.inkSoft, marginBottom: 22 }}>
          Deeper still. The back booth, after midnight.
        </div>
        <SwatchRow label="surfaces" items={surfaces} t={ORBI_DARK} />
        <SwatchRow label="text" items={inks} t={ORBI_DARK} />
        <SwatchRow label="accents" items={accents} t={ORBI_DARK} large />
      </div>
    </Specimen>
  );
}

function SwatchRow({ label, items, t, large = false }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 8 }}>{label}</div>
      <div style={{ display: 'flex', gap: 8 }}>
        {items.map(s => (
          <div key={s.name} style={{ flex: 1 }}>
            <div style={{
              height: large ? 84 : 56,
              background: s.v,
              borderRadius: 8,
              border: s.v === '#FFFCF5' || s.v === '#F1E8D9' || s.v === '#E9DDC8' ? `1px solid ${t.hairline}` : 'none',
            }} />
            <div style={{ marginTop: 6, fontSize: 11, color: t.ink, letterSpacing: -0.1 }}>{s.name}</div>
            <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 8.5, color: t.inkMuted, letterSpacing: 0.4, marginTop: 1 }}>#{s.hex}</div>
            {s.role && <div style={{ fontSize: 9, color: t.inkSoft, marginTop: 2, fontStyle: 'italic', fontFamily: ORBI_TYPE.display }}>{s.role}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Typography ─────────────────────────────────────────────────────────
function TypeSpec() {
  return (
    <Specimen w={420} h={640} label="type · the pairing" sub="instrument + geist">
      <div style={{ padding: '64px 28px 28px', height: '100%', overflow: 'hidden' }}>
        {/* Display */}
        <div style={{ borderBottom: `1px solid ${t.hairline}`, paddingBottom: 22 }}>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 6 }}>display · headlines</div>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 56, lineHeight: 0.92, color: t.ink, letterSpacing: -1.4 }}>
            who’s setting<br/>the table.
          </div>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, color: t.inkSoft, marginTop: 10, letterSpacing: 0.4 }}>
            Instrument Serif Italic · 32–84px · -1.4 tracking
          </div>
        </div>

        {/* Subhead — display upright variant for restraint */}
        <div style={{ borderBottom: `1px solid ${t.hairline}`, paddingBottom: 18, marginTop: 18 }}>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 6 }}>quote · from the host</div>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, lineHeight: 1.35, color: t.inkSoft }}>
            “No agenda. The kind of lunch that becomes dinner.”
          </div>
        </div>

        {/* Body */}
        <div style={{ borderBottom: `1px solid ${t.hairline}`, paddingBottom: 16, marginTop: 18 }}>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 6 }}>body · ui copy</div>
          <div style={{ fontFamily: ORBI_TYPE.sans, fontSize: 15, lineHeight: 1.5, color: t.ink, fontWeight: 400 }}>
            ORBI keeps the guest list secret on purpose — the mystery is the product. You’ll meet everyone at the table.
          </div>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, color: t.inkSoft, marginTop: 10 }}>
            Geist · 13–16px · weights 400/500
          </div>
        </div>

        {/* Mono */}
        <div style={{ marginTop: 18 }}>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 6 }}>mono · metadata</div>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 11.5, color: t.ink, letterSpacing: 1.2, textTransform: 'uppercase' }}>
            THUR · NOV 14 · 7:30PM · NOLITA
          </div>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, color: t.inkSoft, marginTop: 8 }}>
            Geist Mono · 10–12px · +1 to +1.4 tracking
          </div>
        </div>
      </div>
    </Specimen>
  );
}

// ─── Icon set ───────────────────────────────────────────────────────────
function IconSet() {
  const outline = [
    [IcHome, 'home'], [IcFeed, 'feed'], [IcPlus, 'add'], [IcCalendar, 'when'], [IcClock, 'time'],
    [IcPin, 'place'], [IcBell, 'pings'], [IcGrid, 'archive'], [IcUser, 'you'], [IcSearch, 'find'],
    [IcOrbit, 'orbit'], [IcChair, 'seat'], [IcLock, 'sealed'], [IcUnlock, 'opened'], [IcCamera, 'photo'],
    [IcShare, 'share'], [IcChevR, 'next'], [IcCheck, 'yes'], [IcX, 'close'], [IcMore, 'more'],
  ];
  const filled = [
    [IcSparkleF, 'reveal'], [IcSeatF, 'taken'], [IcFlameF, 'tonight'], [IcMoonF, 'quiet'],
    [IcCircleF, 'orbit'], [IcDotF, 'dot'], [IcHeartF, 'love'],
  ];
  return (
    <Specimen w={420} h={560} label="iconography" sub="outline + filled">
      <div style={{ padding: '60px 28px 28px', height: '100%', overflowY: 'auto' }}>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 24, lineHeight: 1, color: t.ink, marginBottom: 4, letterSpacing: -0.4 }}>
          warm, hand-drawn-precise.
        </div>
        <div style={{ fontSize: 12.5, color: t.inkSoft, marginBottom: 22 }}>
          Outline 1.6px for navigation. Filled glyphs only for emphasis — a sealed seat, a tonight reminder.
        </div>

        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 10 }}>outline · 1.6px</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, marginBottom: 22 }}>
          {outline.map(([Ic, name]) => (
            <div key={name} style={{ background: t.paper, border: `1px solid ${t.hairline}`, borderRadius: 10, padding: '14px 6px 8px', textAlign: 'center' }}>
              <div style={{ height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Ic size={22} color={t.ink} stroke={1.6} />
              </div>
              <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 8.5, color: t.inkMuted, marginTop: 4, letterSpacing: 0.3 }}>{name}</div>
            </div>
          ))}
        </div>

        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 10 }}>filled · emphasis</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
          {filled.map(([Ic, name]) => (
            <div key={name} style={{ background: t.paper, border: `1px solid ${t.hairline}`, borderRadius: 10, padding: '14px 6px 8px', textAlign: 'center' }}>
              <div style={{ height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Ic size={20} color={t.terracotta} />
              </div>
              <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 8.5, color: t.inkMuted, marginTop: 4, letterSpacing: 0.3 }}>{name}</div>
            </div>
          ))}
        </div>
      </div>
    </Specimen>
  );
}

// ─── Voice & Tone ───────────────────────────────────────────────────────
function VoiceSpec() {
  const samples = [
    { ctx: 'first launch',          orbi: 'Pull up a chair.', anti: 'Welcome! Let’s get you set up 🎉' },
    { ctx: 'rsvp confirmation',     orbi: 'Your seat is saved. The table is sealed.', anti: 'You’re going! 1 of 4 confirmed' },
    { ctx: 'empty feed',            orbi: 'Nobody’s set the table.', anti: 'No reservations available right now' },
    { ctx: 'morning reminder',      orbi: 'Tonight at 7:30. You don’t know who else. We promise to keep it that way.', anti: 'Reminder: Your reservation is in 4 hours' },
    { ctx: 'host posts',            orbi: 'Marcus opened a table.', anti: 'New post from @marcus_eats' },
    { ctx: 'someone joined',        orbi: 'A seat just filled.', anti: '+1 confirmed ✅' },
    { ctx: 'connection request',    orbi: 'Keep them in your orbit?', anti: 'Add as friend' },
    { ctx: 'error · network',  orbi: 'The kitchen’s a little slow tonight. Try once more?', anti: 'Network error 503' },
    { ctx: 'quiet week',            orbi: 'No new tables in your orbit. Sometimes that’s the point.', anti: 'You have 0 notifications' },
  ];
  return (
    <Specimen w={460} h={640} label="voice & tone" sub="ORBI speaks like a thoughtful host">
      <div style={{ padding: '60px 28px 28px', height: '100%', overflowY: 'auto' }}>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 26, lineHeight: 1.05, color: t.ink, letterSpacing: -0.4, marginBottom: 6 }}>
          warm. specific. quiet.
        </div>
        <div style={{ fontSize: 12.5, color: t.inkSoft, marginBottom: 20 }}>
          Lowercase by default. Italic display for emotional beats. Mono caps for metadata. No emoji, no exclamation, no caps lock.
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {samples.map((s, i) => (
            <div key={i} style={{ background: t.paper, borderRadius: 12, padding: '12px 14px', border: `1px solid ${t.hairline}` }}>
              <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9, letterSpacing: 1.2, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 8 }}>
                {s.ctx}
              </div>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 17, color: t.ink, lineHeight: 1.35, marginBottom: 6 }}>
                “{s.orbi}”
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontFamily: ORBI_TYPE.sans, fontSize: 11.5, color: t.inkMuted, lineHeight: 1.45 }}>
                <span style={{ color: t.inkFaint, fontFamily: ORBI_TYPE.mono, marginTop: 1, fontSize: 10 }}>not:</span>
                <span style={{ textDecoration: 'line-through', textDecorationColor: t.inkFaint }}>{s.anti}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 22, padding: '14px 16px', background: t.vellum, borderRadius: 12 }}>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 15, color: t.ink, lineHeight: 1.4 }}>
            If a generic app would shout, ORBI lowers its voice.
          </div>
        </div>
      </div>
    </Specimen>
  );
}

// ─── The "principles" tile — small card explaining the brand ────────────
function Principles() {
  const items = [
    ['mystery is the product', 'The list is sealed. Surprise is sacred.'],
    ['the table, not the timeline', 'No likes, no comments, no infinite scroll.'],
    ['hospitality not technology', 'Sound like a thoughtful host, never an app.'],
    ['quieter than your other apps', 'Fewer pings, fewer reasons to open us.'],
  ];
  return (
    <Specimen w={420} h={560} label="principles" sub="the four constraints">
      <div style={{ padding: '60px 28px 28px', height: '100%' }}>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 38, lineHeight: 0.95, color: t.ink, letterSpacing: -0.7, marginBottom: 22 }}>
          What ORBI is.<br/><span style={{ color: t.terracotta }}>What it isn’t.</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {items.map(([head, body], i) => (
            <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <div style={{ width: 22, fontFamily: ORBI_TYPE.mono, fontSize: 10, color: t.terracotta, letterSpacing: 0.5, paddingTop: 3 }}>
                0{i + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 19, color: t.ink, lineHeight: 1.2, letterSpacing: -0.2 }}>
                  {head}
                </div>
                <div style={{ fontSize: 13, color: t.inkSoft, marginTop: 4, lineHeight: 1.45 }}>
                  {body}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Specimen>
  );
}

// ─── Logo 05 · The wax seal ─────────────────────────────────────────────
function Logo05() {
  return (
    <Specimen label="05 · the seal" sub="wax · ceremonial">
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{
          width: 140, height: 140, borderRadius: '50%',
          background: t.terracotta,
          boxShadow: `0 14px 36px -10px ${t.terracotta}88, inset 2px 2px 4px rgba(255,255,255,0.18), inset -2px -2px 4px rgba(0,0,0,0.25)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative',
        }}>
          <div style={{ position: 'absolute', inset: 8, borderRadius: '50%', border: '1px dashed rgba(255,250,238,0.45)' }} />
          <span style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 76, color: '#FFFAEE', letterSpacing: -2, lineHeight: 1, marginTop: -6 }}>O</span>
        </div>
        <div style={{ marginTop: 26, fontFamily: ORBI_TYPE.sans, fontSize: 22, fontWeight: 500, color: t.ink, letterSpacing: 6 }}>
          O R B I
        </div>
        <div style={{ marginTop: 6, fontFamily: ORBI_TYPE.mono, fontSize: 9, color: t.inkMuted, letterSpacing: 2, textTransform: 'uppercase' }}>
          est. nyc · mmxxvi
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 22, left: 24, right: 24, display: 'flex', justifyContent: 'space-between', fontFamily: ORBI_TYPE.mono, fontSize: 9.5, color: t.inkMuted, letterSpacing: 0.6 }}>
        <span>ceremonial · invitation</span>
        <span>seal motif</span>
      </div>
    </Specimen>
  );
}

// ─── Logo 06 · Lowercase whisper ────────────────────────────────────────
function Logo06() {
  return (
    <Specimen label="06 · the whisper" sub="lowercase · restrained">
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 148, lineHeight: 0.85, color: t.ink, letterSpacing: -5, position: 'relative' }}>
          orbi
        </div>
        <div style={{ marginTop: 18, fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 18, color: t.terracotta }}>
          quieter than your other apps.
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 22, left: 24, right: 24, display: 'flex', justifyContent: 'space-between', fontFamily: ORBI_TYPE.mono, fontSize: 9.5, color: t.inkMuted, letterSpacing: 0.6 }}>
        <span>all lowercase · -5 tracking</span>
        <span>spoken softly</span>
      </div>
    </Specimen>
  );
}

// ─── Logo 07 · The plate ────────────────────────────────────────────────
function Logo07() {
  return (
    <Specimen label="07 · the plate" sub="monogram + word">
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        {/* O as a plate with a single dot — the empty seat */}
        <svg width="170" height="170" viewBox="0 0 170 170">
          <circle cx="85" cy="85" r="78" fill="none" stroke={t.ink} strokeWidth="2.4" />
          <circle cx="85" cy="85" r="64" fill="none" stroke={t.ink} strokeWidth="1" opacity="0.25" />
          <circle cx="85" cy="85" r="6" fill={t.terracotta} />
        </svg>
        <div style={{ marginTop: 16, fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 70, lineHeight: 0.9, color: t.ink, letterSpacing: -2 }}>
          ORBI
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 22, left: 24, right: 24, display: 'flex', justifyContent: 'space-between', fontFamily: ORBI_TYPE.mono, fontSize: 9.5, color: t.inkMuted, letterSpacing: 0.6 }}>
        <span>the plate · you at the center</span>
        <span>monogram</span>
      </div>
    </Specimen>
  );
}

// ─── Logo 08 · The constellation (4 seats) ─────────────────────────────
function Logo08() {
  return (
    <Specimen label="08 · the table of four" sub="kinetic · four seats">
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <svg width="240" height="120" viewBox="0 0 240 120" style={{ marginBottom: 6 }}>
          <line x1="36" y1="40" x2="204" y2="40" stroke={t.ink} strokeWidth="0.8" opacity="0.4" />
          <line x1="120" y1="40" x2="120" y2="92" stroke={t.ink} strokeWidth="0.8" opacity="0.4" />
          <circle cx="36"  cy="40" r="7" fill={t.ink} />
          <circle cx="92"  cy="40" r="7" fill={t.ink} />
          <circle cx="148" cy="40" r="7" fill={t.ink} />
          <circle cx="204" cy="40" r="7" fill={t.terracotta} />
          <text x="120" y="108" textAnchor="middle" fontFamily={ORBI_TYPE.mono} fontSize="9" letterSpacing="2" fill={t.inkMuted} style={{ textTransform: 'uppercase' }}>
            ONE OF THEM IS YOU
          </text>
        </svg>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 78, lineHeight: 0.9, color: t.ink, letterSpacing: -2.4, marginTop: 12 }}>
          ORBI
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 22, left: 24, right: 24, display: 'flex', justifyContent: 'space-between', fontFamily: ORBI_TYPE.mono, fontSize: 9.5, color: t.inkMuted, letterSpacing: 0.6 }}>
        <span>four dots, one in terracotta</span>
        <span>animated mark</span>
      </div>
    </Specimen>
  );
}

// ─── Alternative — Linen (the original, for comparison only) ────────────
function PalettePaper() {
  const tp = ORBI_PALETTES.linen.light;
  const surfaces = [
    { name: 'linen',  hex: 'F1E8D9', v: tp.bg },
    { name: 'sand',   hex: 'E9DDC8', v: tp.bgSoft },
    { name: 'paper',  hex: 'FFFCF5', v: tp.paper },
    { name: 'vellum', hex: 'E8D9BC', v: tp.vellum },
  ];
  const inks = [
    { name: 'umber',  hex: '2A1F19', v: tp.ink },
    { name: 'walnut', hex: '5C4A3D', v: tp.inkSoft },
    { name: 'pebble', hex: '8C7864', v: tp.inkMuted },
  ];
  const accents = [
    { name: 'terracotta', hex: 'B8553A', v: tp.terracotta, role: 'primary' },
    { name: 'ember',      hex: '8C2E20', v: tp.ember,      role: 'emphasis' },
    { name: 'gold',       hex: 'A8794A', v: tp.gold,       role: 'metal' },
    { name: 'olive',      hex: '6B7A4F', v: tp.olive,      role: 'secondary' },
  ];
  return (
    <Specimen w={420} h={560} theme={tp} label="alt palette · linen" sub="the original">
      <div style={{ padding: '60px 28px 28px', height: '100%' }}>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 28, color: tp.ink, letterSpacing: -0.4, lineHeight: 1, marginBottom: 4 }}>
          for comparison.
        </div>
        <div style={{ fontSize: 12.5, color: tp.inkSoft, marginBottom: 22 }}>
          The warm cream + terracotta direction. Kept here so the contrast is visible.
        </div>
        <SwatchRow label="surfaces" items={surfaces} t={tp} />
        <SwatchRow label="ink" items={inks} t={tp} />
        <SwatchRow label="accents" items={accents} t={tp} large />
      </div>
    </Specimen>
  );
}

Object.assign(window, {
  Logo01, Logo02, Logo03, Logo04, Logo05, Logo06, Logo07, Logo08,
  PaletteLight, PaletteDark, PalettePaper, TypeSpec, IconSet, VoiceSpec, Principles,
  Specimen,
});
