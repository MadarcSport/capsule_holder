'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { finishes } from './finishes';

const Viewer = dynamic(() => import('./Viewer'), { ssr: false, loading: () => <div className="loading">Preparing your 3D model��</div> });

export default function Configurator() {
  const [finish, setFinish] = useState(0);
  const [open, setOpen] = useState(false);
  const [reset, setReset] = useState(0);
  const [spin, setSpin] = useState(false);
  const [dimensions, setDimensions] = useState(false);
  const toggle = () => setOpen(previous => !previous);
  return <>
    <header className="header"><a href="#top" className="wordmark">forma<span>.</span></a><span className="header-label">COFFEE AT HOME</span><a className="nav-link" href="#details">Product details <span>�K</span></a></header>
    <section className="hero" id="top">
      <div className="stage"><div className="stage-top"><span>INTERACTIVE 3D</span><button className="quiet" onClick={() => {setReset(r => r + 1); setSpin(false);}}>Reset view ?</button></div>
        <Viewer finish={finishes[finish]} open={open} onToggle={toggle} reset={reset} spin={spin} dimensions={dimensions}/>
        <div className="stage-bottom"><span>Drag to rotate �� Scroll to zoom �� Click a drawer</span><button className="quiet" onClick={() => setSpin(!spin)} aria-pressed={spin}>{spin ? 'Pause rotation' : 'Auto rotate'} ?</button></div>
      </div>
      <aside className="panel"><div className="intro"><p className="eyebrow">THE COFFEE COLLECTION</p><h1>Your coffee.<br/>Perfectly kept.</h1><p className="subtitle">A compact capsule organizer with four sliding drawers and space for three espresso glasses.</p></div>
        <div className="config-block"><div className="label"><h2>Finish</h2><span>{finishes[finish].name}</span></div><div className="swatches">{finishes.map((f,i) => <button key={f.name} className={'swatch '+(i===finish?'selected':'')} style={{'--swatch':f.color} as React.CSSProperties} aria-label={f.name} aria-pressed={i===finish} onClick={() => setFinish(i)}><span/></button>)}</div><p className="muted">Choose the housing finish. The cups stay Creamy White.</p></div>
        <div className="config-block"><div className="label"><h2>Explore drawers</h2><button className="quiet" onClick={toggle}>{open?'Close':'Open'}</button></div></div>
        <button className="dimension-button" aria-pressed={dimensions} onClick={()=>setDimensions(!dimensions)}>{dimensions?'Hide':'Show'} dimensions <span>{dimensions?'?':'+'}</span></button>
        <div className="mini-specs"><div><strong>40</strong><span>capsules</span></div><div><strong>4</strong><span>drawers</span></div><div><strong>3</strong><span>espresso cups</span></div></div>
      </aside>
    </section>
    <section className="details" id="details"><div><p className="eyebrow">DESIGNED FOR YOUR COFFEE RITUAL</p><h2>Everything in its place.</h2><p>Four independent trays keep your coffee selection organized, while three recessed cup rests keep espresso glasses within reach.</p></div><dl><div><dt>Size �� D �� W �� H</dt><dd>250 �� 105 �� 205 mm</dd></div><div><dt>Format</dt><dd>Original-style capsules</dd></div><div><dt>Capacity</dt><dd>10 capsules per drawer</dd></div><div><dt>Model</dt><dd>Concept prototype</dd></div></dl></section>
    <footer><span>forma.</span><a href="/capsuleHolder6.glb" download>Download the 3D model ��</a></footer>
  </>;
}

