import{r as o}from"./react-core-Cwa8ljXS.js";const g=["rise","gold","crown","wisdom","love","truth","silence","faith","soul","fire","grace","black","boy","light","king","blood","roots","voice","dream","power","breath","now","art","word","bone","vow","glow","rune","ink","free","deep","still","real","born","pure","mind","brave","loss","hurt","heal","grow","know","see","feel","be"];let R=0;function $(){const f=o.useRef({x:0,y:0}),m=o.useRef({x:0,y:0}),d=o.useRef([]),u=o.useRef(0);return o.useEffect(()=>{if(window.matchMedia("(max-width: 767px)").matches)return;const r=document.createElement("div");r.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:9990;overflow:hidden;",document.body.appendChild(r);const p=n=>{f.current={x:n.clientX,y:n.clientY}};window.addEventListener("mousemove",p,{passive:!0});const b=90,h=1800;function w(n){const{x:s,y:a}=f.current,x=m.current,y=s-x.x,v=a-x.y;if(Math.sqrt(y*y+v*v)>b){m.current={x:s,y:a};const e=g[Math.floor(Math.random()*g.length)],i=++R,t=document.createElement("span"),c=(Math.random()-.5)*40,l=(Math.random()-.5)*20;t.textContent=e,t.style.cssText=`
          position: absolute;
          left: ${s+c}px;
          top: ${a+l}px;
          transform: translate(-50%, -50%);
          font-family: 'Cormorant Garamond', serif;
          font-size: ${10+Math.random()*8}px;
          font-style: italic;
          color: rgba(251,191,36,0.7);
          pointer-events: none;
          white-space: nowrap;
          user-select: none;
          will-change: transform, opacity;
          letter-spacing: 0.08em;
          transition: none;
        `,r.appendChild(t),d.current.push({id:i,x:s+c,y:a+l,word:e,el:t,born:n})}d.current=d.current.filter(e=>{const i=n-e.born;if(i>h)return e.el.remove(),!1;const t=i/h,c=Math.max(0,(1-t)*.7),l=t*35,M=(Math.random()-.5)*.5;return e.el.style.opacity=String(c),e.el.style.transform=`translate(-50%, calc(-50% - ${l}px)) skewX(${M}deg)`,!0}),u.current=requestAnimationFrame(w)}return u.current=requestAnimationFrame(w),()=>{window.removeEventListener("mousemove",p),cancelAnimationFrame(u.current),r.remove()}},[]),null}export{$ as default};
