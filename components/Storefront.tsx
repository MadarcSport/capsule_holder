'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useEffect, useState } from 'react';

const Viewer = dynamic(() => import('./Viewer'), { ssr: false, loading: () => <div className="loading">Preparing your 3D model...</div> });
import { finishes } from './finishes';
const photos = [
  {src:'/images/coffee-station.png',label:'Coffee station',alt:'Concept rendering of a blue capsule organizer beside an espresso machine in a warm kitchen'},
  {src:'/images/drawer-detail.png',label:'Drawer detail',alt:'Concept rendering of a red capsule organizer with open silver drawers and espresso glasses'},
  {src:'/images/dimensions.png',label:'Dimensions',alt:'Proposed organizer dimensions without glasses, 250 mm long, 105 mm wide and 205 mm high.'},
  {src:'/images/packaging.png',label:'Packaging',alt:'Forma retail box concept in cream, espresso brown and copper with the blue organizer on the front.'},
];
const PRICE=29.99;
const money=(value:number)=>value.toLocaleString('en-US',{style:'currency',currency:'USD'});
type CartLine={finish:number;quantity:number};
function BagIcon(){return <span className="bag-icon" aria-hidden="true"/>;}
function Quantity({value,onChange,label='Quantity'}:{value:number;onChange:(n:number)=>void;label?:string}){return <div className="quantity" role="group" aria-label={label}><button type="button" aria-label={`Decrease ${label.toLowerCase()}`} disabled={value<=1} onClick={()=>onChange(value-1)}>-</button><span>{value}</span><button type="button" aria-label={`Increase ${label.toLowerCase()}`} disabled={value>=99} onClick={()=>onChange(value+1)}>+</button></div>;}

export default function Storefront(){
  const [finish,setFinish]=useState(0),[open,setOpen]=useState(false),[reset,setReset]=useState(0),[spin,setSpin]=useState(false),[dimensions,setDimensions]=useState(false),[media,setMedia]=useState(-1),[quantity,setQuantity]=useState(1),[cart,setCart]=useState<CartLine[]>([]),[hydrated,setHydrated]=useState(false),[basket,setBasket]=useState(false),[checkout,setCheckout]=useState(false),[added,setAdded]=useState(false);
  const count=cart.reduce((sum,line)=>sum+line.quantity,0),subtotal=count*PRICE;
  useEffect(()=>{try{const stored:unknown=JSON.parse(localStorage.getItem('forma-cart-v1')||'[]');if(Array.isArray(stored))setCart(stored.filter((line):line is CartLine=>line && Number.isInteger(line.finish) && line.finish>=0 && line.finish<finishes.length && Number.isInteger(line.quantity) && line.quantity>0 && line.quantity<=99));}catch{/* start empty */}setHydrated(true);},[]);
  useEffect(()=>{if(hydrated)try{localStorage.setItem('forma-cart-v1',JSON.stringify(cart));}catch{/* storage unavailable */}},[cart,hydrated]);
  useEffect(()=>{if(!basket)return;const close=(event:KeyboardEvent)=>{if(event.key==='Escape')setBasket(false);};document.addEventListener('keydown',close);const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.removeEventListener('keydown',close);document.body.style.overflow=previous;};},[basket]);
  useEffect(()=>{if(!added)return;const t=window.setTimeout(()=>setAdded(false),1700);return()=>window.clearTimeout(t);},[added]);
  const setAll=(value:boolean)=>{setMedia(-1);setOpen(value);};
  const toggle=()=>setAll(!open);
  const add=()=>{setCart(previous=>{const line=previous.find(item=>item.finish===finish);return line?previous.map(item=>item.finish===finish?{...item,quantity:Math.min(99,item.quantity+quantity)}:item):[...previous,{finish,quantity}];});setAdded(true);setCheckout(false);setBasket(true);};
  const changeCart=(id:number,n:number)=>setCart(previous=>previous.map(line=>line.finish===id?{...line,quantity:n}:line));
  const remove=(id:number)=>setCart(previous=>previous.filter(line=>line.finish!==id));
  return <>
    <header className="header"><a href="#top" className="wordmark" aria-label="Forma Coffee home">forma<span>.</span></a><nav aria-label="Main navigation"><a href="#top">Organizer</a><a href="#details">Features</a><a href="#specifications">Specifications</a></nav><button className="cart-trigger" onClick={()=>{setCheckout(false);setBasket(true);}}><BagIcon/><span>Basket</span><strong>{count}</strong></button></header>
    <div className="crumbs"><a href="#top">Coffee accessories</a><span>/</span><span>Capsule organizer</span></div>
    <section className="hero" id="top">
      <div className="product-gallery"><div className="stage"><div className="stage-top"><span>{media===-1?'INTERACTIVE 3D':media===2?'PROPOSED DIMENSIONS':media===3?'PACKAGING CONCEPT':'PRODUCT GALLERY'}</span>{media===-1&&<button className="quiet" onClick={()=>{setReset(r=>r+1);setSpin(false);}}>Reset view</button>}</div>
        {media===-1?<Viewer finish={finishes[finish]} open={open} onToggle={toggle} reset={reset} spin={spin} dimensions={dimensions}/>:<Image className="gallery-photo" style={{objectFit:'contain'}} src={photos[media].src} alt={photos[media].alt} fill sizes="(max-width: 900px) 90vw, 55vw"/>}
        {media===-1&&<div className="stage-bottom"><span>Drag to rotate / Scroll to zoom / Click a drawer</span><button className="quiet" onClick={()=>setSpin(!spin)} aria-pressed={spin}>{spin?'Pause rotation':'Auto rotate'}</button></div>}
      </div><style>{`
        .gallery-thumbs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:clamp(3px,1vw,10px)}
        .gallery-thumbs .thumb{width:100%;min-width:0;padding:3px;font-size:clamp(9px,1.7vw,11px);text-align:center}
        .gallery-thumbs .thumb img{object-fit:contain}
        .stage:has(.gallery-photo){background:#f8f2e9;display:grid;place-items:center}
        .stage:has(.gallery-photo) .stage-top{background:#fffc;padding:6px 9px;width:fit-content;left:8px;top:8px}
        @media(max-width:440px){.gallery-thumbs .thumb{height:88px;justify-content:flex-start;gap:3px}.gallery-thumbs .thumb img,.gallery-thumbs .cube-icon{height:48px;margin:0}}
      `}</style><div className="gallery-thumbs" aria-label="Product media"><button className={media===-1?'thumb active':'thumb'} aria-pressed={media===-1} onClick={()=>setMedia(-1)}><span className="cube-icon">3D</span><span>Explore in 3D</span></button>{photos.map((photo,i)=><button key={photo.src} className={media===i?'thumb active':'thumb'} aria-pressed={media===i} onClick={()=>setMedia(i)}><Image src={photo.src} alt="" width={118} height={62}/><span>{photo.label}</span></button>)}</div></div>
      <aside className="panel"><div className="intro"><p className="eyebrow">FORMA COFFEE COLLECTION</p><h1>Capsule<br className="desktop-break"/> organizer.</h1><a href="#reviews" className="rating"><span className="stars" aria-label="5 out of 5 stars">★★★★★</span><strong>5.0</strong><span>Demo rating</span></a><p className="subtitle">Your favorite blends, beautifully organized. A compact espresso station with four sliding trays and three glass cup rests.</p><div className="price-row"><strong>{money(PRICE)}</strong><span>USD</span></div></div>
        <div className="config-block"><div className="label"><h2>Finish</h2><span>{finishes[finish].name}</span></div><div className="swatches">{finishes.map((f,i)=><button key={f.name} className={'swatch '+(i===finish?'selected':'')} style={{'--swatch':f.color} as React.CSSProperties} aria-label={f.name} aria-pressed={i===finish} onClick={()=>{setFinish(i);setMedia(-1);}}><span/></button>)}</div><p className="muted">Choose the housing finish. The cups stay Creamy White.</p></div>
        <div className="purchase-row"><Quantity value={quantity} onChange={setQuantity}/><button className="add-button" onClick={add}><BagIcon/>{added?'Added to basket':'Add to basket'}<span aria-hidden="true">+</span></button></div><p className="purchase-note">Prototype store · No payment is collected.</p>
        <div className="config-block drawer-config">
          <div className="label">
            <h2>Explore the drawers</h2>
            <button type="button" className="drawer-toggle" aria-expanded={open} onClick={toggle}>
              {open?'Close drawers':'Open drawers'}
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="12" fill="var(--espresso)"/>
                <path d="M7 10l5 5 5-5" fill="none" stroke="#fff5e4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
          <button className="text-button" aria-pressed={dimensions} onClick={()=>{setMedia(-1);setDimensions(!dimensions);}}>{dimensions?'Hide':'Show'} dimensions</button>
        </div>
        <div className="mini-specs"><div><strong>40</strong><span>capsules</span></div><div><strong>4</strong><span>drawers</span></div><div><strong>3</strong><span>espresso cups</span></div></div>
      </aside>
    </section>
    <section className="feature-strip" aria-label="Key features"><div><strong>40 capsules</strong><span>Organize four coffee varieties</span></div><div><strong>Compact design</strong><span>250 × 105 × 205 mm</span></div><div><strong>3 espresso glasses</strong><span>Designed for your daily ritual</span></div><div><strong>Original-style pods</strong><span>Designed for 37 mm capsules</span></div></section>
    <section id="details" className="story-section"><div className="story-image"><Image src={photos[0].src} alt={photos[0].alt} fill sizes="(max-width: 600px) 90vw, 50vw"/><span className="image-caption">Concept imagery</span></div><div className="story-copy"><p className="eyebrow">THE COFFEE RITUAL</p><h2>Make room<br/>for a moment.</h2><p>Bring your coffee essentials together without taking up unnecessary counter space. The sculpted housing sits alongside your machine, with your favorite capsules and espresso glasses always close at hand.</p><a href="#top" className="inline-link">Configure your organizer <span>→</span></a></div></section>
    <section className="story-section reverse"><div className="story-image"><Image src={photos[1].src} alt={photos[1].alt} fill sizes="(max-width: 600px) 90vw, 50vw"/><span className="image-caption">Concept imagery</span></div><div className="story-copy"><p className="eyebrow">DESIGNED TO ORGANIZE</p><h2>Find your<br/>favorite blend.</h2><p>Four independent sliding trays, ten capsules each. Separate your intense blends, mild roasts, lungo and decaf in a compact cabinet with brushed silver drawer fronts.</p><button className="inline-link" onClick={()=>{setAll(true);document.getElementById('top')?.scrollIntoView({behavior:'smooth'});}}>Explore all four drawers <span>→</span></button></div></section>
    <section className="spec-section" id="specifications"><div><p className="eyebrow">PRODUCT INFORMATION</p><h2>Every detail counts.</h2><p>Designed for compact Original-style coffee stations. Product measurements and materials are proposed specifications for the prototype.</p><a className="inline-link" href="/capsuleHolder6.glb" download>Download the 3D model <span>↓</span></a></div><dl className="spec-table">{[['Dimensions (D × W × H)','250 × 105 × 205 mm'],['Height with glasses','Approx. 260 mm'],['Estimated weight','Approx. 1.2 kg (holder only)'],['Capsule capacity','40 Original-style capsules'],['Drawer capacity','10 per drawer / 4 drawers'],['Cup rests','3 × 80–100 ml glasses'],['Housing','Proposed molded ABS'],['Drawer finish','Proposed brushed stainless steel'],['Package contents','Organizer and 3 espresso glasses (proposed)'],['Compatibility','Original-style capsules; not Vertuo or Dolce Gusto']].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>
    <section className="reviews-section" id="reviews"><div><p className="eyebrow">CUSTOMER REVIEWS</p><h2>Made for coffee lovers.</h2></div><div className="rating-card"><strong className="review-score">5.0<span>/5</span></strong><span className="stars" aria-label="Five stars">★★★★★</span><p>Illustrative rating for this storefront prototype. No verified customer reviews yet.</p></div></section>
    <section className="faq-section"><h2>Frequently asked questions</h2><div><details><summary>Which capsules fit?</summary><p>The organizer is designed around Original-style capsules with rims around 37 mm. Vertuo and Dolce Gusto capsules require a different drawer design. Final fit is subject to testing.</p></details><details><summary>Are the glasses included?</summary><p>The proposed retail set includes three espresso glasses. Final package contents may change after prototyping.</p></details><details><summary>How do I clean it?</summary><p>Wipe the housing and drawers with a soft damp cloth. Cleaning and dishwasher compatibility for the final product have not yet been validated.</p></details><details><summary>Can I place an order now?</summary><p>This is a demo store. Add your preferred finish to the basket to try the experience; no order, payment or shipping is processed.</p></details></div></section>
    <footer><a className="wordmark" href="#top">forma<span>.</span></a><span>Independent concept accessory. Not affiliated with Nespresso.</span><a href="#top">Back to top ↑</a></footer>
    {basket&&<div className="cart-overlay" onClick={()=>setBasket(false)}><aside role="dialog" aria-modal="true" aria-label="Your basket" className="basket-panel" onClick={event=>event.stopPropagation()}><div className="basket-heading"><div><p className="eyebrow">YOUR SELECTION</p><h2>Basket ({count})</h2></div><button autoFocus className="close-cart" aria-label="Close basket" onClick={()=>setBasket(false)}>×</button></div><div className="basket-body">{cart.length===0?<div className="empty-cart"><BagIcon/><h3>Your basket is empty.</h3><button className="inline-link" onClick={()=>setBasket(false)}>Continue shopping →</button></div>:cart.map(line=><div className="cart-line" key={line.finish}><div className="cart-color" style={{background:finishes[line.finish].color}}><span/><span/><span/><span/></div><div className="cart-line-info"><h3>Capsule organizer</h3><p>{finishes[line.finish].name}</p><div className="cart-line-bottom"><Quantity value={line.quantity} onChange={n=>changeCart(line.finish,n)} label={`${finishes[line.finish].name} quantity`}/><button className="text-button" onClick={()=>remove(line.finish)}>Remove</button></div></div><strong>{money(line.quantity*PRICE)}</strong></div>)}</div><div className="basket-footer"><div className="subtotal"><span>Subtotal</span><strong>{money(subtotal)}</strong></div><p>Shipping and taxes are not calculated in this demo.</p><button className="add-button checkout" disabled={!count} onClick={()=>setCheckout(true)}>Continue to checkout <span>→</span></button>{checkout&&<p role="status" className="checkout-message">You're all set! This prototype does not collect payment or place orders.</p>}<button className="continue" onClick={()=>setBasket(false)}>Continue shopping</button></div></aside></div>}
  </>;
}
