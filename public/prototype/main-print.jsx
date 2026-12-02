// ORBI print app — flattens DesignCanvas into A landscape pages, one artboard per page.
// Uses the same components from main.jsx so visual fidelity is identical.

function PrintPage({ title, label, children, w = 402, h = 874 }) {
  return (
    <div className="print-page">
      <div className="print-meta">
        <div className="print-sec">{title}</div>
        <div className="print-lbl">{label}</div>
      </div>
      <div className="print-stage" style={{ '--aw': w + 'px', '--ah': h + 'px' }}>
        <div className="print-stage-inner" style={{ width: w, height: h }}>
          {children}
        </div>
      </div>
    </div>
  );
}

function PrintCoverPage() {
  return (
    <div className="print-page print-cover">
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', color: ORBI_LIGHT.inkMuted, marginBottom: 12 }}>
          brand &amp; product system · v1
        </div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 220, lineHeight: 0.85, color: ORBI_LIGHT.ink, letterSpacing: -8 }}>
          ORBI
        </div>
        <div style={{ marginTop: 24, fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 32, color: ORBI_LIGHT.terracotta, letterSpacing: -0.4 }}>
          from mutuals to real connections.
        </div>
        <div style={{ marginTop: 64, fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', color: ORBI_LIGHT.inkMuted }}>
          new york · {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </div>
      </div>
    </div>
  );
}

function PrintApp() {
  const dark = false;
  const phoneW = 402, phoneH = 874;

  return (
    <div className="print-root">
      <PrintCoverPage />

      {/* ─── Brand · Logos ─── */}
      {[
        ['01 · wordmark',      <Logo01 key="l1" />],
        ['02 · orbit mark',    <Logo02 key="l2" />],
        ['03 · empty seat',    <Logo03 key="l3" />],
        ['04 · converging',    <Logo04 key="l4" />],
        ['05 · the seal',      <Logo05 key="l5" />],
        ['06 · the whisper',   <Logo06 key="l6" />],
        ['07 · the plate',     <Logo07 key="l7" />],
        ['08 · table of four', <Logo08 key="l8" />],
      ].map(([label, el]) => (
        <PrintPage key={label} title="Brand · Logo directions" label={label} w={340} h={540}>
          {el}
        </PrintPage>
      ))}

      {/* ─── Brand · System ─── */}
      <PrintPage title="Brand · The system" label="palette · linen (recommended)" w={420} h={560}><PaletteLight /></PrintPage>
      <PrintPage title="Brand · The system" label="palette · paper (alt)"        w={420} h={560}><PalettePaper /></PrintPage>
      <PrintPage title="Brand · The system" label="palette · dark"               w={420} h={560}><PaletteDark /></PrintPage>
      <PrintPage title="Brand · The system" label="typography"   w={420} h={640}><TypeSpec /></PrintPage>
      <PrintPage title="Brand · The system" label="iconography"  w={420} h={560}><IconSet /></PrintPage>
      <PrintPage title="Brand · The system" label="voice & tone" w={460} h={640}><VoiceSpec /></PrintPage>
      <PrintPage title="Brand · The system" label="brand principles" w={420} h={560}><Principles /></PrintPage>

      {/* ─── iOS · Welcome & Feed ─── */}
      <PrintPage title="iOS · Welcome & feed" label="onboarding 01" w={phoneW} h={phoneH}>
        <StaticOnboarding step={0} dark={dark} />
      </PrintPage>
      <PrintPage title="iOS · Welcome & feed" label="onboarding 02" w={phoneW} h={phoneH}>
        <StaticOnboarding step={1} dark={dark} />
      </PrintPage>
      <PrintPage title="iOS · Welcome & feed" label="onboarding 03" w={phoneW} h={phoneH}>
        <StaticOnboarding step={2} dark={dark} />
      </PrintPage>
      <PrintPage title="iOS · Welcome & feed" label="home feed" w={phoneW} h={phoneH}>
        <StaticHome dark={dark} />
      </PrintPage>

      {/* ─── iOS · Mystery loop ─── */}
      <PrintPage title="iOS · The mystery loop" label="reservation detail" w={phoneW} h={phoneH}>
        <StaticDetail dark={dark} />
      </PrintPage>
      <PrintPage title="iOS · The mystery loop" label="rsvp · mystery" w={phoneW} h={phoneH}>
        <StaticRSVP phase="prompt" dark={dark} />
      </PrintPage>
      <PrintPage title="iOS · The mystery loop" label="rsvp · sealed" w={phoneW} h={phoneH}>
        <StaticRSVP phase="sealed" dark={dark} />
      </PrintPage>
      <PrintPage title="iOS · The mystery loop" label="check-in · arriving" w={phoneW} h={phoneH}>
        <StaticCheckIn phase="arriving" dark={dark} />
      </PrintPage>
      <PrintPage title="iOS · The mystery loop" label="check-in · you're in" w={phoneW} h={phoneH}>
        <StaticCheckIn phase="checked" dark={dark} />
      </PrintPage>
      <PrintPage title="iOS · The mystery loop" label="create a table" w={phoneW} h={phoneH}>
        <StaticCreate dark={dark} />
      </PrintPage>

      {/* ─── iOS · After the dinner ─── */}
      <PrintPage title="iOS · After the dinner" label="reveal" w={phoneW} h={phoneH}>
        <StaticReveal dark={dark} />
      </PrintPage>
      <PrintPage title="iOS · After the dinner" label="connect" w={phoneW} h={phoneH}>
        <StaticConnect dark={dark} />
      </PrintPage>

      {/* ─── iOS · Memories ─── */}
      <PrintPage title="iOS · Memories — the city's wall" label="memories · gallery" w={phoneW} h={phoneH}>
        <StaticPhotos dark={dark} />
      </PrintPage>
      <PrintPage title="iOS · Memories — the city's wall" label="memories · at Lilia" w={phoneW} h={phoneH}>
        <StaticPhotos dark={dark} defaultFilter={{ kind: 'restaurant', value: 'Lilia', label: 'Lilia' }} />
      </PrintPage>
      <PrintPage title="iOS · Memories — the city's wall" label="memories · with Naomi" w={phoneW} h={phoneH}>
        <StaticPhotos dark={dark} defaultFilter={{ kind: 'person', value: 'u1', label: 'Naomi K.' }} />
      </PrintPage>
      <PrintPage title="iOS · Memories — the city's wall" label="memories · for slow brunch" w={phoneW} h={phoneH}>
        <StaticPhotos dark={dark} defaultFilter={{ kind: 'occasion', value: 'slow brunch', label: 'slow brunch' }} />
      </PrintPage>
      <PrintPage title="iOS · Memories — the city's wall" label="memories · first launch" w={phoneW} h={phoneH}>
        <StaticPhotos dark={dark} empty />
      </PrintPage>

      {/* ─── iOS · System screens ─── */}
      <PrintPage title="iOS · System" label="profile" w={phoneW} h={phoneH}>
        <StaticProfile dark={dark} />
      </PrintPage>
      <PrintPage title="iOS · System" label="pings (notifications)" w={phoneW} h={phoneH}>
        <StaticNotifs dark={dark} />
      </PrintPage>
      <PrintPage title="iOS · System" label="empty state" w={phoneW} h={phoneH}>
        <StaticEmpty dark={dark} />
      </PrintPage>
      <PrintPage title="iOS · System" label="push notification" w={phoneW} h={phoneH}>
        <PushPreview />
      </PrintPage>

      {/* ─── iOS · Settings ─── */}
      <PrintPage title="iOS · Settings" label="settings · full scroll" w={phoneW} h={phoneH}>
        <StaticSettings dark={dark} />
      </PrintPage>
      <PrintPage title="iOS · Settings" label="leave ORBI · modal" w={phoneW} h={phoneH}>
        <StaticSettings dark={dark} showLeaveModal />
      </PrintPage>

      {/* ─── Android parity ─── */}
      <PrintPage title="Android · parity" label="android · feed" w={428} h={910}><AndroidHome /></PrintPage>
      <PrintPage title="Android · parity" label="android · create" w={428} h={910}><AndroidCreate /></PrintPage>
      <PrintPage title="Android · parity" label="android · mystery" w={428} h={910}><AndroidRSVP /></PrintPage>
      <PrintPage title="Android · parity" label="android · reveal" w={428} h={910}><AndroidReveal /></PrintPage>

      {/* Closing */}
      <div className="print-page print-cover">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 72, lineHeight: 1.0, color: ORBI_LIGHT.ink, letterSpacing: -1.6, maxWidth: 700 }}>
            made for the table,<br/>
            <span style={{ color: ORBI_LIGHT.terracotta }}>not the timeline.</span>
          </div>
          <div style={{ marginTop: 64, fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', color: ORBI_LIGHT.inkMuted }}>
            orbi · end of the document
          </div>
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<PrintApp />);

// Auto-print once fonts and JSX are ready — skip if flagged (for PPTX capture)
(async () => {
  if (window.__SKIP_AUTOPRINT) return;
  try { await document.fonts.ready; } catch {}
  setTimeout(() => window.print(), 800);
})();
