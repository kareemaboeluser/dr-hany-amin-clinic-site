import React from 'react';

export type Cfg = {
  theme: Record<string, string>;
  layout: 'split' | 'center' | 'stack';
  scene: { type: string; count?: number; labels?: string[] };
  name: string; role: string; kicker: string; intro: string;
  stats: { n: string; l: string }[];
  marquee: string[];
  servicesTitle: string;
  services: { t: string; d: string; tag?: string }[];
  about?: { title: string; lines: string[] };
  hours?: { d: string; t: string }[]; hoursNote?: string;
  places?: { t: string; a: string; note?: string }[];
  contacts: { l: string; v: string; href?: string }[];
  cta: { l: string; href: string };
  sourceLine: string;
  portrait?: string; photos?: { src: string; alt: string }[];
};

const fib = (n: number) => Array.from({ length: n }, (_, i) => {
  const y = 1 - (i / (n - 1)) * 2; const r = Math.sqrt(1 - y * y); const t = Math.PI * (3 - Math.sqrt(5)) * i;
  return { x: Math.cos(t) * r, y, z: Math.sin(t) * r };
});

function Scene({ s }: { s: Cfg['scene'] }) {
  const n = s.count ?? 12;
  const items = Array.from({ length: n }, (_, i) => i);
  let body: React.ReactNode = null;
  if (s.type === 'blades') {
    body = <div className="sc-in spin">{items.map(i => <div key={i} className="blade" style={{ transform: `rotateY(${(i * 360) / n}deg) translateZ(230px)`, animationDelay: `${i * 0.12}s` }}><span>{s.labels?.[i % (s.labels?.length || 1)] ?? ''}</span></div>)}</div>;
  } else if (s.type === 'rings') {
    body = <div className="sc-in tilt">{items.map(i => <div key={i} className="ring" style={{ width: 70 + i * (360 / n), height: 70 + i * (360 / n), animationDuration: `${10 + i * 3}s`, animationDirection: i % 2 ? 'reverse' : 'normal' }} />)}<div className="orb" /></div>;
  } else if (s.type === 'stack') {
    body = <div className="sc-in spin slow">{items.map(i => { const w = 120 + 90 * Math.sin((i / (n - 1)) * Math.PI); return <div key={i} className="disc" style={{ width: w, height: w, transform: `translateY(${(i - n / 2) * 24}px) rotateX(72deg) rotateZ(${i * 14}deg)` }}><i /></div>; })}</div>;
  } else if (s.type === 'cube') {
    const f = ['front', 'back', 'right', 'left', 'top', 'bottom'];
    body = <div className="sc-in spin"><div className="cube">{f.map((k, i) => <div key={k} className={'face ' + k}><span>{s.labels?.[i % (s.labels?.length || 1)] ?? ''}</span></div>)}</div><div className="cube small rev">{f.map(k => <div key={k} className={'face ' + k} />)}</div></div>;
  } else if (s.type === 'sphere') {
    const pts = fib(n * 22);
    body = <div className="sc-in spin tiltx">{pts.map((p, i) => <b key={i} className={'dot' + (i % 9 === 0 ? ' hot' : '')} style={{ transform: `translate3d(${p.x * 190}px,${p.y * 190}px,${p.z * 190}px)` }} />)}{[0, 1, 2].map(k => <div key={k} className="ring" style={{ width: 400, height: 400, transform: `rotateX(${k * 60}deg) rotateY(${k * 30}deg)`, animation: 'none' }} />)}</div>;
  } else if (s.type === 'helix') {
    body = <div className="sc-in spin slow">{items.map(i => { const a = (i / n) * Math.PI * 4; const y = (i - n / 2) * 18; return <React.Fragment key={i}><b className="dot big" style={{ transform: `translate3d(${Math.cos(a) * 110}px,${y}px,${Math.sin(a) * 110}px)` }} /><b className="dot big hot" style={{ transform: `translate3d(${Math.cos(a + Math.PI) * 110}px,${y}px,${Math.sin(a + Math.PI) * 110}px)` }} /><u className="bar" style={{ transform: `translateY(${y}px) rotateY(${-a}rad)` }} /></React.Fragment>; })}</div>;
  } else if (s.type === 'petals') {
    body = <div className="sc-in spin slow tiltx">{items.map(i => <div key={i} className="petal" style={{ transform: `rotateY(${(i * 360) / n}deg) rotateX(62deg) translateZ(40px)` }} />)}</div>;
  } else if (s.type === 'prism') {
    const R = 120 / Math.tan(Math.PI / n);
    body = <div className="sc-in spin">{items.map(i => <div key={i} className="pface" style={{ transform: `rotateY(${(i * 360) / n}deg) translateZ(${R}px)` }}><span>{s.labels?.[i % (s.labels?.length || 1)] ?? ''}</span></div>)}</div>;
  }
  return <div className="scene" aria-hidden="true"><div className="sc-scale">{body}</div></div>;
}

export function Site({ c }: { c: Cfg }) {
  const t = c.theme;
  const style = Object.fromEntries(Object.entries(t).map(([k, v]) => ['--' + k, v])) as React.CSSProperties;
  const mq = [...c.marquee, ...c.marquee];
  return <div className={`site lay-${c.layout}`} dir="rtl" lang="ar" style={style}>
    <header className="nav"><b className="brand">{c.name}</b><a className="cta sm" href={c.cta.href}>{c.cta.l}</a></header>
    <section className="hero">
      <div className="hero-txt">
        <p className="kick">{c.kicker}</p>
        <h1>{c.name}</h1>
        <p className="role">{c.role}</p>
        <p className="lead">{c.intro}</p>
        <div className="btns"><a className="cta" href={c.cta.href}>{c.cta.l}</a><a className="ghost" href="#services">الخدمات</a></div>
      </div>
      <div className="hero-vis">
        <Scene s={c.scene} />
        {c.portrait && <figure className="portrait"><img src={c.portrait} alt={c.name} /></figure>}
      </div>
    </section>
    <div className="marq" aria-hidden="true"><div className="marq-in">{mq.map((m, i) => <span key={i}>{m}<i>✦</i></span>)}</div></div>
    <section className="stats">{c.stats.map((s, i) => <div key={i} className="stat"><b>{s.n}</b><span>{s.l}</span></div>)}</section>
    <section id="services" className="sec">
      <h2><small>01</small>{c.servicesTitle}</h2>
      <div className="grid">{c.services.map((s, i) => <article key={i} className="card" style={{ animationDelay: `${i * 0.07}s` }}><span className="num">{String(i + 1).padStart(2, '0')}</span>{s.tag && <em>{s.tag}</em>}<h3>{s.t}</h3><p>{s.d}</p></article>)}</div>
    </section>
    {c.photos && c.photos.length > 0 && <section className="sec"><div className="photos">{c.photos.map((p, i) => <img key={i} src={p.src} alt={p.alt} />)}</div></section>}
    {c.about && <section className="sec about"><h2><small>02</small>{c.about.title}</h2><ul>{c.about.lines.map((l, i) => <li key={i}>{l}</li>)}</ul></section>}
    <section className="sec visit">
      <h2><small>03</small>المواعيد والعنوان</h2>
      <div className="vgrid">
        {(c.hours || c.hoursNote) && <div className="panel"><h3>مواعيد العيادة</h3>{c.hours?.map((h, i) => <div className="hrow" key={i}><span>{h.d}</span><b>{h.t}</b></div>)}{c.hoursNote && <p className="note">{c.hoursNote}</p>}</div>}
        {c.places?.map((p, i) => <div className="panel" key={i}><h3>{p.t}</h3><p>{p.a}</p>{p.note && <p className="note">{p.note}</p>}</div>)}
        <div className="panel"><h3>التواصل</h3>{c.contacts.map((k, i) => <div className="hrow" key={i}><span>{k.l}</span>{k.href ? <a href={k.href}><bdi>{k.v}</bdi></a> : <b><bdi>{k.v}</bdi></b>}</div>)}<a className="cta wide" href={c.cta.href}>{c.cta.l}</a></div>
      </div>
    </section>
    <footer className="foot"><span>{c.sourceLine}</span></footer>
  </div>;
}
