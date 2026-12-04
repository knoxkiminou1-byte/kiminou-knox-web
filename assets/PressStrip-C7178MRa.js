import{j as e}from"./react-core-Cwa8ljXS.js";const d=["Miles Hall Foundation","National Honor Society","Breaking Barriers Youth Summit","NCSA Sports","MaxPreps","BookShop.org","The Tee Shirt Teens"],c=["2020 U.S. Census Campaign","East Palo Alto Community","Cristo Rey De La Salle","Ygnacio Valley High School","AAFC Director","Ten Published Books","Class of 2025"];function t({items:r,reverse:s=!1,speed:a=40}){const o=[...r,...r,...r],n=r.length*a;return e.jsx("div",{className:"relative overflow-hidden w-full",children:e.jsx("div",{className:"flex whitespace-nowrap",style:{animation:`marquee-${s?"reverse":"forward"} ${n}s linear infinite`},children:o.map((i,l)=>e.jsxs("span",{className:"inline-flex items-center gap-6 mx-8 shrink-0",children:[e.jsx("span",{className:`font-serif text-lg md:text-xl tracking-wide ${s?"text-white/53":"text-white/58"} hover:text-amber-300/70 transition-colors duration-300`,children:i}),e.jsx("span",{className:"text-amber-500/30 text-xs",children:"✦"})]},l))})})}function x(){return e.jsxs("section",{className:"py-10 border-y border-white/5 overflow-hidden bg-background","data-testid":"press-strip",children:[e.jsx("style",{children:`
        @keyframes marquee-forward {
          from { transform: translateX(0); }
          to { transform: translateX(-33.333%); }
        }
        @keyframes marquee-reverse {
          from { transform: translateX(-33.333%); }
          to { transform: translateX(0); }
        }
      `}),e.jsxs("div",{className:"space-y-4",children:[e.jsx(t,{items:d,speed:45}),e.jsx(t,{items:c,reverse:!0,speed:50})]})]})}export{x as default};
