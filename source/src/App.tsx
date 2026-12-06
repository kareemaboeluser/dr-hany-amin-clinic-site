import React from 'react';

const WA = 'https://wa.me/201223968790?text=%D8%A3%D8%B1%D9%8A%D8%AF%20%D8%AD%D8%AC%D8%B2%20%D9%85%D9%88%D8%B9%D8%AF';
const TEL = 'tel:+201223968790';
const TEL2 = 'tel:+20224861610';
const MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('299 Ramses St, Ramses, Cairo');

const days = [
  { d: 'السبت', open: true },
  { d: 'الأحد', open: true },
  { d: 'الاثنين', open: true },
  { d: 'الثلاثاء', open: true },
  { d: 'الأربعاء', open: true },
  { d: 'الخميس', open: true },
  { d: 'الجمعة', open: false },
];

const DEMO_CHIP = false;

const ar = (n: number) => String(n).replace(/[0-9]/g, (x) => '٠١٢٣٤٥٦٧٨٩'[+x]);

/* an ECG trace drawn from a beat pattern, so it scales to any width */
function ecg(w: number, h: number, beats: number) {
  const base = h * 0.62;
  const amp = h * 0.36;
  const seg = w / beats;
  const pts: [number, number][] = [];
  for (let i = 0; i < beats; i++) {
    const x = i * seg;
    const p = (f: number, y: number) => pts.push([x + seg * f, base + y]);
    p(0, 0); p(0.11, 0); p(0.17, -amp * 0.16); p(0.23, amp * 0.1);
    p(0.29, -amp); p(0.35, amp * 0.92); p(0.43, -amp * 0.24);
    p(0.51, 0); p(0.63, amp * 0.13); p(0.75, -amp * 0.05); p(0.87, 0); p(1, 0);
  }
  return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
}

function Mark() {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" fill="none" aria-hidden="true">
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="9" stroke="currentColor" strokeOpacity=".45" />
      <path d="M5 17h4l2-5 3 11 3-14 2.6 8H27" stroke="currentColor" strokeWidth="1.7"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Arrow({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="cv-arrow">
      <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function useReveal() {
  React.useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    root.classList.add('cv-anim');
    const els = Array.from(document.querySelectorAll('[data-reveal]'));
    const show = (el: Element) => el.classList.add('is-in');
    if (!('IntersectionObserver' in window)) { els.forEach(show); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    els.forEach((el) => io.observe(el));
    const t = window.setTimeout(() => els.forEach(show), 1600);
    return () => { io.disconnect(); window.clearTimeout(t); };
  }, []);
}

function useScrollUI() {
  const [stuck, setStuck] = React.useState(false);
  const [prog, setProg] = React.useState(0);
  React.useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const h = document.documentElement;
      setStuck(h.scrollTop > 24);
      const max = h.scrollHeight - h.clientHeight;
      setProg(max > 40 ? Math.min(1, h.scrollTop / max) : 0);
    };
    const on = () => { if (!raf) raf = window.requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);
  return { stuck, prog };
}


/* scroll-linked progress for drawn scenes: writes --p (0..1) per element */
function useScrollFx() {
  React.useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const els = Array.from(document.querySelectorAll('[data-fx]')) as HTMLElement[];
    if (!els.length) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight || 800;
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        const span = vh * 0.86 + r.height * 0.5;
        const p = Math.min(1, Math.max(0, (vh * 0.94 - r.top) / (span || 1)));
        el.style.setProperty('--p', p.toFixed(4));
      });
    };
    const on = () => { if (!raf) raf = window.requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);
}

/* numbers that count up once they are on screen, rendered in Arabic-Indic digits */
function useCount() {
  React.useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const els = Array.from(document.querySelectorAll('[data-count]')) as HTMLElement[];
    const paint = (el: HTMLElement, v: number) => { el.textContent = ar(Math.round(v)); };
    if (reduce || !('IntersectionObserver' in window)) { els.forEach((el) => paint(el, +el.dataset.count!)); return; }
    els.forEach((el) => paint(el, 0));
    const run = (el: HTMLElement) => {
      const to = +el.dataset.count!;
      const t0 = performance.now();
      const dur = 1100;
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / dur);
        paint(el, to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { run(e.target as HTMLElement); io.unobserve(e.target); } });
    }, { threshold: 0.4 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export function App() {
  useReveal();
  useScrollFx();
  useCount();
  const { stuck, prog } = useScrollUI();
  const trace = ecg(1400, 220, 7);

  return (
    <div className="cv" dir="rtl" lang="ar">
      <div className="cv-prog" aria-hidden="true"><i style={{ transform: `scaleX(${prog})` }} /></div>
      <a className="cv-skip" href="#departments">تخطَّ إلى الأقسام</a>

      <header className={'cv-top' + (stuck ? ' is-stuck' : '')}>
        <div className="cv-top-in">
          <a className="cv-brand" href="#top">
            <span className="cv-mark"><Mark /></span>
            <span className="cv-brand-t">
              <b>المركز التخصصي للقلب</b>
              <i>وقلب الأطفال · د. هاني أمين</i>
            </span>
          </a>
          {DEMO_CHIP && (
            <span className="cv-demo-chip"><i aria-hidden="true" />نسخة تجريبية غير رسمية</span>
          )}
          <nav className="cv-nav" aria-label="أقسام الصفحة">
            <a href="#departments">الأقسام</a>
            <a href="#card">كارت المتابعة</a>
            <a href="#hours">المواعيد</a>
            <a href="#where">الموقع</a>
          </nav>
          <div className="cv-top-cta">
            <a className="cv-btn cv-btn-line cv-btn-sm" href={TEL}><span dir="ltr">0122 396 8790</span></a>
            <a className="cv-btn cv-btn-solid cv-btn-sm" href={WA} target="_blank" rel="noopener">احجز موعد</a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* ---------------- hero ---------------- */}
        <section className="cv-hero">
          <svg className="cv-grain" aria-hidden="true">
            <filter id="cvNoise"><feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" /></filter>
            <rect width="100%" height="100%" filter="url(#cvNoise)" />
          </svg>
          <div className="cv-hero-grid">
            <div className="cv-hero-copy">
              <p className="cv-kicker"><i />القاهرة · شارع رمسيس</p>
              <h1 className="cv-title">
                <span>جميع فحوص القلب</span>
                <span className="cv-title-2">في مكان واحد</span>
              </h1>
              <p className="cv-sub">المركز التخصصي للقلب وقلب الأطفال · د. هاني أمين</p>
              <p className="cv-lead">
                أطباء قلب وقلب أطفال في القاهرة، والفحوص كلها في المركز نفسه. نستقبل كل أيام الأسبوع
                ما عدا الجمعة، من ٩ صباحاً إلى ٩ مساءً.
              </p>
              <div className="cv-actions">
                <a className="cv-btn cv-btn-solid" href={WA} target="_blank" rel="noopener">احجز على واتساب<Arrow /></a>
                <a className="cv-btn cv-btn-line" href={TEL2}>اتصل بالمركز</a>
              </div>
            </div>

            <div className="cv-monitor" aria-hidden="true" data-fx>
              <div className="cv-monitor-head">
                <span className="cv-dot" />
                <b>ECG</b>
                <i>رسم توضيحي</i>
              </div>
              <svg className="cv-ecg" viewBox="0 0 1400 220" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="cvFade" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#E23A4E" stopOpacity="0" />
                    <stop offset="0.12" stopColor="#E23A4E" stopOpacity="1" />
                    <stop offset="0.88" stopColor="#E23A4E" stopOpacity="1" />
                    <stop offset="1" stopColor="#E23A4E" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <g className="cv-grid-lines">
                  {Array.from({ length: 13 }, (_, i) => (
                    <line key={'v' + i} x1={i * (1400 / 12)} y1="0" x2={i * (1400 / 12)} y2="220" />
                  ))}
                  {Array.from({ length: 5 }, (_, i) => (
                    <line key={'h' + i} x1="0" y1={i * 55} x2="1400" y2={i * 55} />
                  ))}
                </g>
                <path className="cv-trace-base" d={trace} />
                <path className="cv-trace" d={trace} stroke="url(#cvFade)" />
              </svg>
              <div className="cv-monitor-foot">
                <span>متابعة</span><span>فحوص</span><span>قلب أطفال</span>
              </div>
            </div>
          </div>

          <div className="cv-hero-facts">
            <p><b>العنوان</b><span>٢٩٩ شارع رمسيس، تقاطع رمسيس مع أحمد سعيد، أمام كلية رمسيس للبنات</span></p>
            <p><b>المواعيد</b><span>كل أيام الأسبوع عدا الجمعة · ٩ صباحاً إلى ٩ مساءً</span></p>
            <p><b>الحجز</b><span dir="ltr">0122 396 8790</span></p>
          </div>
        </section>

        {/* ---------------- conduction scene: drawn, scroll-linked ---------------- */}
        <section className="cv-conduct" data-fx aria-labelledby="cv-conduct-h">
          <div className="cv-conduct-in">
            <div className="cv-conduct-copy" data-reveal>
              <p className="cv-label">رسم توضيحي</p>
              <h2 className="cv-h2" id="cv-conduct-h">من العقدة الجيبية إلى البطينين</h2>
              <p className="cv-p">
                النبضة تبدأ من العقدة الجيبية أعلى الأذين الأيمن، وتنتقل إلى العقدة الأذينية البطينية،
                ثم تنزل في حزمتين إلى جدار البطينين فيحدث الانقباض. الرسم توضيحي عام، وليس تشخيصاً لحالة.
              </p>
              <ol className="cv-cond-legend">
                <li><i>١</i><span>العقدة الجيبية، ومنها يبدأ الإيقاع</span></li>
                <li><i>٢</i><span>العقدة الأذينية البطينية، محطة العبور</span></li>
                <li><i>٣</i><span>الحزمتان، ونزولهما إلى البطينين</span></li>
              </ol>
            </div>
            <div className="cv-heart-wrap" aria-hidden="true">
              <svg className="cv-heart" viewBox="0 0 460 440" fill="none">
                <path className="cv-heart-outline" d="M230 52C168 6 66 26 66 118c0 88 92 178 164 254 72-76 164-166 164-254C394 26 292 6 230 52Z" />
                <path className="cv-heart-line" d="M230 96c-42-30-104-16-104 44 0 62 64 126 104 172 40-46 104-110 104-172 0-60-62-74-104-44Z" />
                <path className="cv-cond-path" pathLength={1}
                  d="M288 106C272 124 250 146 232 166L232 198C214 242 198 270 186 294M232 198C250 242 266 270 278 294" />
                <g className="cv-node" style={{ '--t': 0.10 } as React.CSSProperties}>
                  <circle cx="288" cy="106" r="7" />
                  <circle className="cv-node-halo" cx="288" cy="106" r="15" />
                </g>
                <g className="cv-node" style={{ '--t': 0.38 } as React.CSSProperties}>
                  <circle cx="232" cy="166" r="7" />
                  <circle className="cv-node-halo" cx="232" cy="166" r="15" />
                </g>
                <g className="cv-node" style={{ '--t': 0.64 } as React.CSSProperties}>
                  <circle cx="186" cy="294" r="5.5" />
                  <circle cx="278" cy="294" r="5.5" />
                </g>
                <text className="cv-node-l" x="302" y="86">العقدة الجيبية</text>
                <text className="cv-node-l" x="206" y="214" textAnchor="end">العقدة الأذينية البطينية</text>
                <text className="cv-node-l" x="232" y="330" textAnchor="middle">الحزمتان</text>
              </svg>
            </div>
          </div>
        </section>

        {/* ---------------- follow-up card ---------------- */}
        <section className="cv-card" id="card">
          <div className="cv-card-in">
            <div className="cv-card-head" data-reveal>
              <p className="cv-label">لحاملي كارت متابعة المركز</p>
              <h2 className="cv-h2">الكارت بيوفّر على كل زيارة</h2>
              <p className="cv-p">
                الخصمان مكتوبان على موقع المركز القديم، ويُفضَّل تأكيدهما على التليفون أو واتساب قبل الزيارة.
              </p>
            </div>
            <div className="cv-discounts">
              <div className="cv-disc" data-reveal>
                <b><span data-count="50">٥٠</span><em>٪</em></b>
                <span>خصم على الكشف</span>
              </div>
              <div className="cv-disc" data-reveal>
                <b><span data-count="25">٢٥</span><em>٪</em></b>
                <span>خصم على جميع فحوص القلب</span>
              </div>
            </div>
          </div>
        </section>

        <div className="cv-divider" aria-hidden="true">
          <svg viewBox="0 0 1600 90" preserveAspectRatio="none">
            <path className="cv-trace-thin" d={ecg(1600, 90, 10)} />
          </svg>
        </div>

        {/* ---------------- departments: css-only tabs ---------------- */}
        <section className="cv-sec" id="departments">
          <div className="cv-sec-head" data-reveal>
            <p className="cv-label">الأقسام</p>
            <h2 className="cv-h2">المركز، الفحوص، وقلب الأطفال</h2>
          </div>

          <div className="cv-tabs" data-reveal>
            <input className="cv-radio" type="radio" name="cvtab" id="cv-t1" defaultChecked />
            <input className="cv-radio" type="radio" name="cvtab" id="cv-t2" />
            <input className="cv-radio" type="radio" name="cvtab" id="cv-t3" />
            <div className="cv-tabbar" role="tablist" aria-label="أقسام المركز">
              <label htmlFor="cv-t1" className="cv-tab">الفحوص</label>
              <label htmlFor="cv-t2" className="cv-tab">قلب الأطفال</label>
              <label htmlFor="cv-t3" className="cv-tab">كارت المتابعة</label>
            </div>
            <div className="cv-panels">
              <div className="cv-panel">
                <div className="cv-panel-t">
                  <h3>جميع فحوص القلب</h3>
                  <p>
                    كل فحوص القلب في مكان واحد، حسب ما هو مكتوب على موقع المركز. اسأل على واتساب عن
                    الفحص المناسب لحالتك، والفريق يوضح لك التفاصيل قبل الحجز.
                  </p>
                  <a className="cv-btn cv-btn-solid cv-btn-sm" href={WA} target="_blank" rel="noopener">
                    اسأل عن الفحص<Arrow size={14} />
                  </a>
                </div>
                <div className="cv-panel-g" aria-hidden="true">
                  <svg viewBox="0 0 240 140" fill="none">
                    <circle cx="120" cy="70" r="52" stroke="currentColor" strokeOpacity=".18" />
                    <circle cx="120" cy="70" r="34" stroke="currentColor" strokeOpacity=".12" />
                    <path className="cv-draw" pathLength={1} d="M14 76h48l10-26 16 56 14-72 12 42h52" stroke="currentColor"
                      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>

              <div className="cv-panel">
                <div className="cv-panel-t">
                  <h3>قلب الأطفال</h3>
                  <p>
                    المركز متخصص في القلب وقلب الأطفال، وأطباء قلب الأطفال بالقاهرة. للأسئلة عن موعد
                    أو فحص لطفل، راسل المركز على واتساب.
                  </p>
                  <a className="cv-btn cv-btn-solid cv-btn-sm" href={WA} target="_blank" rel="noopener">
                    اسأل عن موعد للأطفال<Arrow size={14} />
                  </a>
                </div>
                <div className="cv-panel-g" aria-hidden="true">
                  <svg viewBox="0 0 240 140" fill="none">
                    <path className="cv-draw" pathLength={1} d="M120 118c-30-20-52-38-52-62 0-16 12-28 27-28 10 0 19 6 25 15 6-9 15-15 25-15 15 0 27 12 27 28 0 24-22 42-52 62Z"
                      stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                    <path className="cv-draw cv-draw-2" pathLength={1} d="M74 62h30l8-14 12 30 8-16h34" stroke="currentColor"
                      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" strokeOpacity=".7" />
                  </svg>
                </div>
              </div>

              <div className="cv-panel">
                <div className="cv-panel-t">
                  <h3>كارت متابعة المركز</h3>
                  <p>
                    لحاملي الكارت: خصم ٥٠٪ على الكشف، وخصم ٢٥٪ على جميع فحوص القلب. اسأل عن الكارت
                    وشروطه على التليفون.
                  </p>
                  <a className="cv-btn cv-btn-solid cv-btn-sm" href={TEL}>اسأل عن الكارت<Arrow size={14} /></a>
                </div>
                <div className="cv-panel-g" aria-hidden="true">
                  <svg viewBox="0 0 240 140" fill="none">
                    <rect className="cv-draw" pathLength={1} x="42" y="34" width="156" height="92" rx="14" stroke="currentColor" strokeWidth="1.8" />
                    <path className="cv-draw cv-draw-2" pathLength={1} d="M42 62h156" stroke="currentColor" strokeWidth="1.6" strokeOpacity=".7" />
                    <path className="cv-draw cv-draw-3" pathLength={1} d="M62 90h56M62 106h34" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeOpacity=".6" />
                    <circle cx="172" cy="92" r="14" stroke="currentColor" strokeWidth="1.6" strokeOpacity=".7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- hours ---------------- */}
        <section className="cv-hours" id="hours">
          <div className="cv-hours-in">
            <div className="cv-hours-copy" data-reveal>
              <p className="cv-label">ساعات العمل</p>
              <h2 className="cv-h2">٩ صباحاً إلى ٩ مساءً</h2>
              <p className="cv-p">كل أيام الأسبوع ما عدا الجمعة. المواعيد كما هي مكتوبة على موقع المركز.</p>
              <a className="cv-btn cv-btn-line cv-btn-sm" href={TEL}>اتصل قبل الزيارة<Arrow size={14} /></a>
            </div>
            <div className="cv-week" data-reveal>
              <div className="cv-hours-stats">
                <p><b><span data-count="6">٦</span></b><span>أيام عمل في الأسبوع</span></p>
                <p><b><span data-count="12">١٢</span></b><span>ساعة عمل يومياً</span></p>
              </div>
              {days.map((d, i) => (
                <div className={'cv-day' + (d.open ? '' : ' is-off')} key={d.d} style={{ '--i': i } as React.CSSProperties}>
                  <span className="cv-day-n">{d.d}</span>
                  <div className="cv-day-track"><i /></div>
                  <span className="cv-day-v">{d.open ? '٩ ص — ٩ م' : 'مغلق'}</span>
                </div>
              ))}
              <p className="cv-week-note">الشريط يمثل اليوم كامل، والجزء الملوّن هو ساعات العمل.</p>
            </div>
          </div>
        </section>

        {/* ---------------- where ---------------- */}
        <section className="cv-where" id="where">
          <div className="cv-where-in">
            <div className="cv-where-copy" data-reveal>
              <p className="cv-label">الموقع</p>
              <h2 className="cv-h2">شارع رمسيس، القاهرة</h2>
              <p className="cv-addr">
                ٢٩٩ شارع رمسيس، تقاطع رمسيس مع أحمد سعيد، أمام كلية رمسيس للبنات.
              </p>
              <a className="cv-maplink" href={MAPS} target="_blank" rel="noopener">افتح الموقع على الخريطة<Arrow size={14} /></a>
              <div className="cv-contact">
                <a href={TEL}><span>موبايل وواتساب</span><b dir="ltr">0122 396 8790</b></a>
                <a href={TEL2}><span>أرضي</span><b dir="ltr">02 2486 1610</b></a>
              </div>
              <a className="cv-btn cv-btn-solid" href={WA} target="_blank" rel="noopener">احجز على واتساب<Arrow /></a>
            </div>
            <div className="cv-where-art" aria-hidden="true" data-fx data-reveal>
              <svg viewBox="0 0 360 360" fill="none">
                <circle cx="180" cy="180" r="150" stroke="currentColor" strokeOpacity=".16" />
                <circle cx="180" cy="180" r="108" stroke="currentColor" strokeOpacity=".12" />
                <circle cx="180" cy="180" r="66" stroke="currentColor" strokeOpacity=".09" />
                <path className="cv-draw" pathLength={1} d="M180 84c-30 0-54 24-54 54 0 40 54 96 54 96s54-56 54-96c0-30-24-54-54-54Z"
                  stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                <circle className="cv-draw cv-draw-2" pathLength={1} cx="180" cy="138" r="18" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </div>
          </div>
        </section>
      </main>

      <footer className="cv-foot">
        <div className="cv-foot-in">
          <div className="cv-foot-brand">
            <span className="cv-mark"><Mark /></span>
            <div>
              <b>المركز التخصصي للقلب وقلب الأطفال</b>
              <span>د. هاني أمين · شارع رمسيس، القاهرة</span>
            </div>
          </div>
          <nav className="cv-foot-nav" aria-label="روابط">
            <a href="#departments">الأقسام</a>
            <a href="#card">كارت المتابعة</a>
            <a href="#hours">المواعيد</a>
            <a href="#where">الموقع</a>
          </nav>
          <div className="cv-foot-meta">
            <a href={TEL} dir="ltr">0122 396 8790</a>
            <a href={TEL2} dir="ltr">02 2486 1610</a>
          </div>
        </div>
        <p className="cv-demo">
          هذا عرض تصميم غير رسمي، وليس الموقع الرسمي للمركز. كل البيانات والمواعيد والخصومات منقولة من
          الموقع القديم للمركز.
        </p>
      </footer>
    </div>
  );
}
