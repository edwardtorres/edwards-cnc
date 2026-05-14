// Edward's CNC — precision/engineered marketing page
// Single-file React app, mounts into #root

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "palette": ["#f5f3ef", "#111111", "#6b6862", "#c64f1e"],
  "fontPair": "plex",
  "density": "regular"
}/*EDITMODE-END*/;

const FONT_PAIRS = {
  plex: { display: "'IBM Plex Sans', system-ui, sans-serif", mono: "'IBM Plex Mono', ui-monospace, monospace", weight: 500, tracking: "-0.01em" },
  grotesk: { display: "'Space Grotesk', system-ui, sans-serif", mono: "'JetBrains Mono', ui-monospace, monospace", weight: 600, tracking: "-0.02em" },
  archivo: { display: "'Archivo', system-ui, sans-serif", mono: "'Archivo Mono', 'IBM Plex Mono', ui-monospace, monospace", weight: 600, tracking: "-0.015em" },
};

const PALETTES = [
  // paper + ink + warm rust accent
  ["#f5f3ef", "#111111", "#6b6862", "#c64f1e"],
  // raw concrete
  ["#e8e4dc", "#1a1a1a", "#5a564f", "#2a2a2a"],
  // workshop dark
  ["#0d0d0d", "#f1efe9", "#8a857b", "#d97706"],
  // steel + blue
  ["#eef0f2", "#0f1419", "#5a6470", "#2563eb"],
];

const DENSITY = {
  tight: { section: "84px", gap: "14px", lead: "1.15", body: "1.45" },
  regular: { section: "128px", gap: "20px", lead: "1.08", body: "1.55" },
  roomy: { section: "176px", gap: "28px", lead: "1.02", body: "1.65" },
};

// ── Data ────────────────────────────────────────────────────────────────────

const CAPABILITIES = [
  {
    code: "01",
    title: "3-Axis Milling",
    body: "Prototype-scale parts in aluminum, brass, and engineering plastics. Pockets, faces, drilled and tapped holes, light contouring.",
    specs: [["Envelope", "12 × 8 × 4 in"], ["Tolerance", "± 0.003 in"], ["Finish", "Ra 63 µin"]],
  },
  {
    code: "02",
    title: "Turning",
    body: "Round stock turning for shafts, bushings, fittings, and threaded features. ID/OD threading, light knurling, drilled centers.",
    specs: [["Swing", "Ø 4.0 in"], ["Length", "12 in"], ["Threads", "UN / metric"]],
  },
  {
    code: "03",
    title: "Prototyping",
    body: "One-off and short-run parts from a STEP/IGES file, hand sketch, or measured drawing. Iterations welcomed.",
    specs: [["Lead time", "3–10 days"], ["Min qty", "1"], ["Max qty", "~50"]],
  },
  {
    code: "04",
    title: "Finishing",
    body: "Standard deburring and bead blast included. Outsourced anodize, black oxide, and powder coat available on request.",
    specs: [["As-machined", "incl."], ["Bead blast", "incl."], ["Anodize", "+lead time"]],
  },
];

const MATERIALS = [
  { group: "Aluminum", items: ["6061-T6", "7075-T6", "2024", "MIC-6 plate"] },
  { group: "Steel", items: ["1018 CR", "1045", "4140 PH", "A36"] },
  { group: "Stainless", items: ["303", "304", "316"] },
  { group: "Brass / Copper", items: ["360 brass", "260 brass", "C110 copper"] },
  { group: "Plastics", items: ["Delrin / acetal", "HDPE", "UHMW", "PEEK", "ABS"] },
  { group: "Other", items: ["Wax (toolpath proof)", "MDF (jigs)", "Customer-supplied"] },
];

const PROCESS = [
  ["Send file", "STEP / IGES / DXF / PDF or a clear sketch with dimensions."],
  ["Get a quote", "Priced per part. Most quotes within one business day."],
  ["Approve & make", "Material ordered, part machined, photos on completion."],
  ["Ship or pickup", "USPS / UPS shipping, or local pickup in Southern California."],
];

// ── Reusable bits ───────────────────────────────────────────────────────────

function Rule({ label, n }) {
  // Drafting-style ruled section header with a number tag
  return (
    <div className="rule" aria-hidden="false">
      <div className="rule-n">{n}</div>
      <div className="rule-label">{label}</div>
      <div className="rule-line" />
    </div>
  );
}

function StripPlaceholder({ ratio = "4/3", label, dense = false, src, overlay }) {
  // Striped fallback. If `src` is provided, render the image over the stripes;
  // onError clears it and the stripes show through.
  const [imgOk, setImgOk] = React.useState(!!src);
  const id = `p-${label.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <div className="ph" style={{ aspectRatio: ratio }}>
      <svg className="ph-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern id={id}
                   width={dense ? "1.2" : "2.4"} height="100"
                   patternUnits="userSpaceOnUse"
                   patternTransform="rotate(35)">
            <line x1="0" y1="0" x2="0" y2="100" stroke="currentColor"
                  strokeOpacity="0.14" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100" height="100" fill={`url(#${id})`} />
      </svg>
      {src && imgOk && (
        <img className="ph-img" src={src} alt={label}
             onError={() => setImgOk(false)} />
      )}
      <div className="ph-frame" />
      {(!src || !imgOk) && <div className="ph-label">{label}</div>}
      <div className="ph-corners">
        <span /><span /><span /><span />
      </div>
      {overlay}
    </div>
  );
}

// ── Sections ────────────────────────────────────────────────────────────────

function TopBar({ palette }) {
  return (
    <header className="topbar">
      <div className="bar-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20">
              <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <line x1="12" y1="0" x2="12" y2="24" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
              <line x1="0" y1="12" x2="24" y2="12" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
            </svg>
          </span>
          <span className="brand-name">Edward&rsquo;s CNC</span>
        </div>
        <nav className="nav">
          <a href="#capabilities">Capabilities</a>
          <a href="#materials">Materials</a>
          <a href="#process">Process</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="bar-status">
          <span className="dot" />
          <span className="mono">Accepting prototype jobs</span>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero">
      <div className="hero-meta mono">
        <span>EST. 2026</span>
        <span>·</span>
        <span>SOUTHERN CALIFORNIA, USA</span>
        <span>·</span>
        <span>SHOP №01</span>
      </div>
      <h1 className="hero-h1">
        Precision parts,<br />
        machined to order<br />
        in <span className="accent">Southern California</span>.
      </h1>
      <p className="hero-sub">
        A one-person shop taking on prototypes and small-run parts for makers,
        hobbyists, and early-stage hardware teams. Send a file &mdash; or a sketch &mdash;
        and get a quote back the next business day.
      </p>
      <div className="hero-cta">
        <a className="btn btn-primary" href="#contact">
          Request a quote
          <span aria-hidden="true">→</span>
        </a>
        <a className="btn btn-ghost" href="#capabilities">See capabilities</a>
      </div>

      <div className="hero-stats">
        <div className="stat">
          <div className="stat-label mono">TOLERANCE</div>
          <div className="stat-val">± 0.003<span className="unit">in</span></div>
        </div>
        <div className="stat">
          <div className="stat-label mono">TYPICAL LEAD</div>
          <div className="stat-val">3<span className="unit">–10 days</span></div>
        </div>
        <div className="stat">
          <div className="stat-label mono">MIN QTY</div>
          <div className="stat-val">1<span className="unit">part</span></div>
        </div>
        <div className="stat">
          <div className="stat-label mono">QUOTE TURNAROUND</div>
          <div className="stat-val">&lt; 24<span className="unit">hrs</span></div>
        </div>
      </div>

      <div className="hero-image">
        <StripPlaceholder
          ratio="21/9"
          label="HERO SHOT  ·  drop a top-down photo of a machined part here"
          src="https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=2000&q=80"
          overlay={
            <div className="ph-annot mono" aria-hidden="true">
              <div className="annot-row"><span className="annot-k">PART</span><span>AL-6061 · proto</span></div>
              <div className="annot-row"><span className="annot-k">OP</span><span>FACE / POCKET / DRILL</span></div>
              <div className="annot-row"><span className="annot-k">TOL</span><span>± 0.003 in</span></div>
            </div>
          }
        />
      </div>
    </section>
  );
}

function Capabilities() {
  return (
    <section id="capabilities" className="section">
      <Rule n="01" label="Capabilities" />
      <div className="cap-grid">
        {CAPABILITIES.map((c) => (
          <article key={c.code} className="cap">
            <div className="cap-head">
              <span className="mono cap-code">/{c.code}</span>
              <h3 className="cap-title">{c.title}</h3>
            </div>
            <p className="cap-body">{c.body}</p>
            <dl className="cap-specs">
              {c.specs.map(([k, v]) => (
                <div className="spec-row" key={k}>
                  <dt className="mono">{k}</dt>
                  <span className="dotted" />
                  <dd className="mono">{v}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>

      <div className="cap-note mono">
        <span>NOTE</span>
        <p>
          Starting small &mdash; first parts are easy geometries with generous
          tolerances. Complexity grows with the shop. If you&rsquo;re not sure
          whether your part is a fit, send it; I&rsquo;ll tell you straight.
        </p>
      </div>
    </section>
  );
}

function Materials() {
  return (
    <section id="materials" className="section">
      <Rule n="02" label="Materials" />
      <div className="mat-intro">
        <p className="lead">
          Stocked materials for fast turnaround, plus custom material on request.
          Customer-supplied stock welcome &mdash; bring it in cut to length when you can.
        </p>
      </div>

      <div className="mat-grid">
        {MATERIALS.map((m) => (
          <div className="mat-col" key={m.group}>
            <div className="mat-group">
              <span className="mono mat-num">{String(MATERIALS.indexOf(m) + 1).padStart(2, "0")}</span>
              <h4>{m.group}</h4>
            </div>
            <ul className="mat-list">
              {m.items.map((it) => (
                <li key={it}>
                  <span className="mono tick">+</span>
                  <span>{it}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function Process() {
  return (
    <section id="process" className="section">
      <Rule n="03" label="How it works" />
      <ol className="proc">
        {PROCESS.map(([title, body], i) => (
          <li className="proc-step" key={title}>
            <div className="proc-n mono">{String(i + 1).padStart(2, "0")}</div>
            <div className="proc-body">
              <h4>{title}</h4>
              <p>{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="section contact">
      <Rule n="04" label="Get in touch" />
      <div className="contact-grid">
        <div className="contact-pitch">
          <h2 className="contact-h">
            Have a part in mind?<br />
            <span className="muted">Send it over.</span>
          </h2>
          <p className="lead">
            The fastest way to a quote is a STEP file plus a quick note on
            quantity, material, and tolerance. Hand sketches with dimensions
            work too &mdash; especially for one-offs.
          </p>
          <a className="btn btn-primary" href="mailto:hello@edwards-cnc.example">
            Email a quote request
            <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="contact-card">
          <div className="card-row">
            <span className="mono k">EMAIL</span>
            <span className="v">hello@edwards-cnc.example</span>
          </div>
          <div className="card-row">
            <span className="mono k">PHONE</span>
            <span className="v">(xxx) xxx&ndash;xxxx</span>
          </div>
          <div className="card-row">
            <span className="mono k">SHOP</span>
            <span className="v">Southern California, USA<br />By appointment</span>
          </div>
          <div className="card-row">
            <span className="mono k">HOURS</span>
            <span className="v">Mon&ndash;Fri · 9a&ndash;6p PT<br />Replies on weekends</span>
          </div>
          <div className="card-row">
            <span className="mono k">FILE TYPES</span>
            <span className="v mono">.step  .stp  .iges  .dxf  .pdf</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="foot-row">
        <div className="foot-brand">
          <span className="mono">© 2026</span>
          <span className="mono">EDWARD&rsquo;S CNC</span>
          <span className="mono muted">SOUTHERN CALIFORNIA · USA</span>
        </div>
        <div className="foot-meta mono muted">
          v0.1 · single-spindle · prototypes welcome
        </div>
      </div>
    </footer>
  );
}

// ── App ─────────────────────────────────────────────────────────────────────

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const palette = t.palette;
  const font = FONT_PAIRS[t.fontPair] || FONT_PAIRS.plex;
  const dens = DENSITY[t.density] || DENSITY.regular;

  const cssVars = {
    "--bg": palette[0],
    "--fg": palette[1],
    "--mid": palette[2],
    "--accent": palette[3],
    "--font-display": font.display,
    "--font-mono": font.mono,
    "--display-weight": font.weight,
    "--display-tracking": font.tracking,
    "--section-pad": dens.section,
    "--gap": dens.gap,
    "--lead": dens.lead,
    "--body-lh": dens.body,
  };

  return (
    <div className="app" style={cssVars}>
      <TopBar palette={palette} />
      <main>
        <Hero />
        <Capabilities />
        <Materials />
        <Process />
        <Contact />
      </main>
      <Footer />

      <TweaksPanel>
        <TweakSection label="Color palette">
          <TweakColor label="Palette" value={palette} options={PALETTES}
                      onChange={(v) => setTweak("palette", v)} />
        </TweakSection>
        <TweakSection label="Typography">
          <TweakRadio label="Font pair" value={t.fontPair}
                      options={[
                        { value: "plex", label: "Plex" },
                        { value: "grotesk", label: "Grotesk" },
                        { value: "archivo", label: "Archivo" },
                      ]}
                      onChange={(v) => setTweak("fontPair", v)} />
        </TweakSection>
        <TweakSection label="Density">
          <TweakRadio label="Spacing" value={t.density}
                      options={[
                        { value: "tight", label: "Tight" },
                        { value: "regular", label: "Regular" },
                        { value: "roomy", label: "Roomy" },
                      ]}
                      onChange={(v) => setTweak("density", v)} />
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
