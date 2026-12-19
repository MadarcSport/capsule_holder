'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

const Viewer = dynamic(() => import('./Viewer'), { ssr: false, loading: () => <div className="loading">Preparing your 3D model��</div> });
const finishes = [
  { name: 'Sunflower', color: '#f6c518' },
  { name: 'Ruby red', color: '#c52736' },
  { name: 'Cobalt blue', color: '#2456b8' },
  { name: 'Carbon black', color: '#25282b' },
];

export default function Configurator() {
  const [finish, setFinish] = useState(0);
  const [open, setOpen] = useState<boolean[]>([false, false, false, false]);
  const [reset, setReset] = useState(0);
  const [spin, setSpin] = useState(false);
  const [dimensions, setDimensions] = useState(false);
  const toggle = (index: number) => setOpen(previous => previous.map((value, i) => i === index ? !value : value));
  return <>
    <header className="header"><a href="#top" className="wordmark">forma<span>.</span></a><span className="header-label">COFFEE AT HOME</span><a className="nav-link" href="#details">Product details <span>�K</span></a></header>
    <section className="hero" id="top">
      <div className="stage"><div className="stage-top"><span>INTERACTIVE 3D</span><button className="quiet" onClick={() => {setReset(r => r + 1); setSpin(false);}}>Reset view ?</button></div>
        <Viewer color={finishes[finish].color} open={open} onToggle={toggle} reset={reset} spin={spin} dimensions={dimensions}/>
        <div className="stage-bottom"><span>Drag to rotate �� Scroll to zoom �� Click a drawer</span><button className="quiet" onClick={() => setSpin(!spin)} aria-pressed={spin}>{spin ? 'Pause rotation' : 'Auto rotate'} ?</button></div>
      </div>
      <aside className="panel"><div className="intro"><p className="eyebrow">THE COFFEE COLLECTION</p><h1>Your coffee.<br/>Perfectly kept.</h1><p className="subtitle">A compact capsule organizer with four sliding drawers and space for three espresso glasses.</p></div>
        <div className="config-block"><div className="label"><h2>Finish</h2><span>{finishes[finish].name}</span></div><div className="swatches">{finishes.map((f,i) => <button key={f.name} className={'swatch '+(i===finish?'selected':'')} style={{'--swatch':f.color} as React.CSSProperties} aria-label={f.name} aria-pressed={i===finish} onClick={() => setFinish(i)}><span/></button>)}</div><p className="muted">Brushed silver drawer fronts on every finish.</p></div>
        <div className="config-block"><div className="label"><h2>Explore drawers</h2><span>{open.filter(Boolean).length} / 4 open</span></div><div className="drawer-buttons">{open.map((v,i)=><button key={i} onClick={()=>toggle(i)} aria-pressed={v} className={v?'active':''}><span>0{i+1}</span><b>{v?'?':'+'}</b></button>)}</div><div className="actions"><button className="text-button" onClick={()=>setOpen([true,true,true,true])}>Open all</button><button className="text-button" onClick={()=>setOpen([false,false,false,false])}>Close all</button></div></div>
        <button className="dimension-button" aria-pressed={dimensions} onClick={()=>setDimensions(!dimensions)}>{dimensions?'Hide':'Show'} dimensions <span>{dimensions?'?':'+'}</span></button>
        <div className="mini-specs"><div><strong>40</strong><span>capsules</span></div><div><strong>4</strong><span>drawers</span></div><div><strong>3</strong><span>espresso cups</span></div></div>
      </aside>
    </section>
    <section className="details" id="details"><div><p className="eyebrow">DESIGNED FOR YOUR COFFEE RITUAL</p><h2>Everything in its place.</h2><p>Four independent trays keep your coffee selection organized, while three recessed cup rests keep espresso glasses within reach.</p></div><dl><div><dt>Size �� D �� W �� H</dt><dd>250 �� 105 �� 205 mm</dd></div><div><dt>Format</dt><dd>Original-style capsules</dd></div><div><dt>Capacity</dt><dd>10 capsules per drawer</dd></div><div><dt>Model</dt><dd>Concept prototype</dd></div></dl></section>
    <footer><span>forma.</span><a href="/models/capsule-holder.glb" download>Download the 3D model ��</a></footer>
  </>;
}

