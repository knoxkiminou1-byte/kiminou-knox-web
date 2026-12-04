import{j as e}from"./react-core-Cwa8ljXS.js";const m=["Kiminou Knox","Author","Athlete","Entrepreneur","Black Boy Lie","Spirit of Solomon","New Orleans","Ten Published Books","Youth Advocate","AAFC Director"];function d({items:t=m,speed:r=32,direction:a="left",className:n="",separator:s="·"}){const o=[...t,...t];return e.jsxs("div",{className:`overflow-hidden border-y border-amber-400/12 py-3.5 relative ${n}`,children:[e.jsx("div",{className:"absolute inset-y-0 left-0 w-20 z-10 pointer-events-none",style:{background:"linear-gradient(to right, black, transparent)"}}),e.jsx("div",{className:"absolute inset-y-0 right-0 w-20 z-10 pointer-events-none",style:{background:"linear-gradient(to left, black, transparent)"}}),e.jsx("div",{className:"flex whitespace-nowrap will-change-transform",style:{animation:`marquee-${a} ${r}s linear infinite`},children:o.map((i,l)=>e.jsxs("span",{className:"inline-flex items-center gap-3 mr-3",children:[e.jsx("span",{className:"text-[10px] uppercase tracking-[0.35em] font-medium text-white/55 hover:text-amber-400/75 transition-colors duration-300",children:i}),e.jsx("span",{className:"text-amber-400/63 text-xs",children:s})]},l))}),e.jsx("style",{children:`
        @keyframes marquee-left {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @keyframes marquee-right {
          from { transform: translateX(-50%); }
          to { transform: translateX(0); }
        }
      `})]})}export{d as default};
