import{r,j as e}from"./react-core-Cwa8ljXS.js";function h(){const l=r.useRef(null),a=r.useRef(null),i=r.useRef({x:window.innerWidth/2,y:window.innerHeight/2}),o=r.useRef({x:i.current.x,y:i.current.y}),c=r.useRef(0),f=r.useRef(0),[p,y]=r.useState(0),[u,d]=r.useState([]),x=r.useCallback(t=>{f.current+=1,y(s=>s+1);const n=Date.now();d(s=>[...s,{id:n,x:t.clientX,y:t.clientY}]),setTimeout(()=>d(s=>s.filter(m=>m.id!==n)),900)},[]);return r.useEffect(()=>{document.body.style.cursor="none";const t=s=>{i.current={x:s.clientX,y:s.clientY},l.current&&(l.current.style.left=s.clientX+"px",l.current.style.top=s.clientY+"px")},n=()=>{o.current.x+=(i.current.x-o.current.x)*.09,o.current.y+=(i.current.y-o.current.y)*.09,a.current&&(a.current.style.left=o.current.x+"px",a.current.style.top=o.current.y+"px"),c.current=requestAnimationFrame(n)};return c.current=requestAnimationFrame(n),window.addEventListener("mousemove",t,{passive:!0}),window.addEventListener("click",x),()=>{document.body.style.cursor="",window.removeEventListener("mousemove",t),window.removeEventListener("click",x),cancelAnimationFrame(c.current)}},[x]),e.jsxs(e.Fragment,{children:[e.jsx("style",{children:`
        @keyframes keyTurn {
          0%   { transform: rotate(0deg) scale(1); }
          25%  { transform: rotate(130deg) scale(1.3); }
          60%  { transform: rotate(85deg) scale(1.18); }
          80%  { transform: rotate(108deg) scale(1.12); }
          100% { transform: rotate(0deg) scale(1); }
        }
        @keyframes lockUnlock {
          0%   { opacity: 0; transform: translate(-50%,-50%) scale(0.4); }
          15%  { opacity: 1; transform: translate(-50%,-60%) scale(1.1); }
          40%  { opacity: 1; transform: translate(-50%,-60%) scale(1); }
          60%  { opacity: 1; transform: translate(-50%,-60%) scale(1); }
          100% { opacity: 0; transform: translate(-50%,-75%) scale(0.7); }
        }
        @keyframes shackleOpen {
          0%,30% { transform: translateY(0); }
          60%    { transform: translateY(-6px) rotate(-15deg); }
          100%   { transform: translateY(-6px) rotate(-15deg); }
        }
        @keyframes sparkle1 {
          0%   { opacity:0; transform: translate(0,0) scale(0); }
          30%  { opacity:1; transform: translate(-8px,-10px) scale(1); }
          100% { opacity:0; transform: translate(-14px,-18px) scale(0); }
        }
        @keyframes sparkle2 {
          0%   { opacity:0; transform: translate(0,0) scale(0); }
          30%  { opacity:1; transform: translate(9px,-11px) scale(1); }
          100% { opacity:0; transform: translate(16px,-20px) scale(0); }
        }
        @keyframes sparkle3 {
          0%   { opacity:0; transform: translate(0,0) scale(0); }
          30%  { opacity:1; transform: translate(-4px,10px) scale(1); }
          100% { opacity:0; transform: translate(-7px,18px) scale(0); }
        }
        @keyframes gemShine {
          0%,100% { opacity:0.7; }
          50%      { opacity:1; filter: brightness(1.5); }
        }
        .trail-ring {
          position: fixed; z-index: 9998; pointer-events: none;
          width: 44px; height: 44px;
          margin-left: -22px; margin-top: -22px;
          border-radius: 50%;
          border: 1px solid rgba(251,191,36,0.22);
          box-shadow: 0 0 14px rgba(251,191,36,0.1), inset 0 0 8px rgba(251,191,36,0.05);
          display: none;
        }
        @media (min-width: 768px) { .trail-ring { display: block; } }
        .key-cursor {
          position: fixed; z-index: 9999; pointer-events: none;
          margin-left: -12px; margin-top: -12px;
          display: none;
        }
        @media (min-width: 768px) { .key-cursor { display: block; } }
        .lock-flash {
          position: fixed; z-index: 10000; pointer-events: none;
          animation: lockUnlock 0.85s cubic-bezier(0.16,1,0.3,1) forwards;
        }
      `}),e.jsx("div",{ref:a,className:"trail-ring"}),e.jsx("div",{ref:l,className:"key-cursor",children:e.jsx("div",{style:{animation:p>0?"keyTurn 0.6s cubic-bezier(0.34,1.56,0.64,1) forwards":"none"},children:e.jsxs("svg",{width:"28",height:"28",viewBox:"0 0 28 28",fill:"none",xmlns:"http://www.w3.org/2000/svg",children:[e.jsxs("defs",{children:[e.jsxs("linearGradient",{id:"goldKey",x1:"0",y1:"0",x2:"1",y2:"1",children:[e.jsx("stop",{offset:"0%",stopColor:"#FEF3C7"}),e.jsx("stop",{offset:"30%",stopColor:"#F59E0B"}),e.jsx("stop",{offset:"65%",stopColor:"#D97706"}),e.jsx("stop",{offset:"100%",stopColor:"#FCD34D"})]}),e.jsxs("radialGradient",{id:"gemBlue",cx:"40%",cy:"35%",r:"60%",children:[e.jsx("stop",{offset:"0%",stopColor:"#BFDBFE"}),e.jsx("stop",{offset:"50%",stopColor:"#60A5FA"}),e.jsx("stop",{offset:"100%",stopColor:"#1D4ED8"})]}),e.jsxs("radialGradient",{id:"gemPink",cx:"40%",cy:"35%",r:"60%",children:[e.jsx("stop",{offset:"0%",stopColor:"#FDE8FF"}),e.jsx("stop",{offset:"50%",stopColor:"#E879F9"}),e.jsx("stop",{offset:"100%",stopColor:"#A21CAF"})]}),e.jsxs("filter",{id:"keyGlow",x:"-40%",y:"-40%",width:"180%",height:"180%",children:[e.jsx("feGaussianBlur",{stdDeviation:"1.5",result:"blur"}),e.jsxs("feMerge",{children:[e.jsx("feMergeNode",{in:"blur"}),e.jsx("feMergeNode",{in:"SourceGraphic"})]})]}),e.jsxs("filter",{id:"goldGlow",x:"-60%",y:"-60%",width:"220%",height:"220%",children:[e.jsx("feGaussianBlur",{stdDeviation:"2.5",result:"glow"}),e.jsx("feColorMatrix",{in:"glow",type:"matrix",values:"1 0.6 0 0 0  0.7 0.4 0 0 0  0 0 0 0 0  0 0 0 0.8 0",result:"gold"}),e.jsxs("feMerge",{children:[e.jsx("feMergeNode",{in:"gold"}),e.jsx("feMergeNode",{in:"SourceGraphic"})]})]})]}),e.jsxs("g",{filter:"url(#goldGlow)",children:[e.jsx("line",{x1:"13",y1:"13",x2:"25",y2:"25",stroke:"url(#goldKey)",strokeWidth:"2.5",strokeLinecap:"round"}),e.jsx("line",{x1:"19.5",y1:"19.5",x2:"17.5",y2:"21.5",stroke:"url(#goldKey)",strokeWidth:"2",strokeLinecap:"round"}),e.jsx("line",{x1:"22",y1:"22",x2:"20",y2:"24",stroke:"url(#goldKey)",strokeWidth:"2",strokeLinecap:"round"}),e.jsx("circle",{cx:"9",cy:"9",r:"7",stroke:"url(#goldKey)",strokeWidth:"2.2"}),e.jsx("circle",{cx:"9",cy:"9",r:"4.5",stroke:"url(#goldKey)",strokeWidth:"0.8",strokeDasharray:"2 1.5",opacity:"0.7"}),e.jsx("circle",{cx:"9",cy:"9",r:"2.5",fill:"rgba(0,0,0,0.6)",stroke:"url(#goldKey)",strokeWidth:"0.6"}),e.jsx("polygon",{points:"9,2.5 11,4.5 9,6.5 7,4.5",fill:"url(#gemBlue)",stroke:"#BFDBFE",strokeWidth:"0.4",style:{animation:"gemShine 2.5s ease-in-out infinite"}}),e.jsx("polygon",{points:"9,2.5 10.2,4 9,3.8",fill:"white",opacity:"0.7"}),e.jsx("polygon",{points:"3,8 4.5,9.2 3,10.4 1.5,9.2",fill:"url(#gemPink)",stroke:"#FDE8FF",strokeWidth:"0.3",style:{animation:"gemShine 3.1s ease-in-out infinite 0.8s"}}),e.jsx("polygon",{points:"3,8 3.8,9 3,8.8",fill:"white",opacity:"0.65"}),e.jsx("polygon",{points:"15,8 16.5,9.2 15,10.4 13.5,9.2",fill:"url(#gemBlue)",stroke:"#BFDBFE",strokeWidth:"0.3",style:{animation:"gemShine 2.8s ease-in-out infinite 0.4s"}}),e.jsx("polygon",{points:"15,8 15.8,9 15,8.8",fill:"white",opacity:"0.65"}),e.jsx("polygon",{points:"9,15.5 10.3,16.5 9,17.5 7.7,16.5",fill:"url(#gemPink)",stroke:"#FDE8FF",strokeWidth:"0.3",style:{animation:"gemShine 3.5s ease-in-out infinite 1.2s"}}),e.jsx("polygon",{points:"9,15.5 9.9,16.3 9,16.1",fill:"white",opacity:"0.65"}),e.jsx("circle",{cx:"18",cy:"18",r:"0.9",fill:"#FEF3C7",opacity:"0.9"}),e.jsx("circle",{cx:"21.5",cy:"21.5",r:"0.7",fill:"#FCD34D",opacity:"0.8"})]})]})},p)}),u.map(t=>e.jsx("div",{className:"lock-flash",style:{left:t.x,top:t.y},children:e.jsxs("svg",{width:"30",height:"36",viewBox:"0 0 30 36",fill:"none",xmlns:"http://www.w3.org/2000/svg",children:[e.jsx("defs",{children:e.jsxs("linearGradient",{id:`lockGold${t.id}`,x1:"0",y1:"0",x2:"0",y2:"1",children:[e.jsx("stop",{offset:"0%",stopColor:"#FCD34D"}),e.jsx("stop",{offset:"50%",stopColor:"#D97706"}),e.jsx("stop",{offset:"100%",stopColor:"#F59E0B"})]})}),e.jsx("rect",{x:"4",y:"16",width:"22",height:"18",rx:"3",fill:`url(#lockGold${t.id})`,opacity:"0.95"}),e.jsx("circle",{cx:"15",cy:"24",r:"3",fill:"rgba(0,0,0,0.5)"}),e.jsx("rect",{x:"13.5",y:"24",width:"3",height:"5",rx:"1",fill:"rgba(0,0,0,0.5)"}),e.jsx("g",{style:{animation:"shackleOpen 0.85s ease-out forwards",transformOrigin:"4px 16px"},children:e.jsx("path",{d:"M7 16 L7 10 Q7 4 15 4 Q23 4 23 10 L23 16",stroke:`url(#lockGold${t.id})`,strokeWidth:"4",strokeLinecap:"round",fill:"none"})}),e.jsx("circle",{cx:"15",cy:"16",r:"1.2",fill:"#FEF3C7",style:{animation:"sparkle1 0.85s ease-out forwards"}}),e.jsx("circle",{cx:"15",cy:"16",r:"1",fill:"#FDE68A",style:{animation:"sparkle2 0.85s ease-out forwards 0.05s"}}),e.jsx("circle",{cx:"15",cy:"16",r:"0.8",fill:"#FCD34D",style:{animation:"sparkle3 0.85s ease-out forwards 0.1s"}})]})},t.id))]})}export{h as default};
