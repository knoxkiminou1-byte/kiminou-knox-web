import{r as m,j as e}from"./react-core-Cwa8ljXS.js";import{aH as f}from"./vendor-CFqYDwhc.js";function g(){return m.useEffect(()=>{const r=document.getElementById("splash"),n=document.getElementById("hotspot"),a=document.getElementById("enterBtn");function d(o){const l=o.currentTarget,p=l.getBoundingClientRect(),c=o.clientX-p.left,h=o.clientY-p.top,t=document.createElement("div");t.classList.add("ripple"),t.style.left=c+"px",t.style.top=h+"px",t.style.width="20px",t.style.height="20px",t.style.position="absolute",t.style.borderRadius="50%",t.style.background="rgba(255,212,0,.4)",t.style.transform="scale(0)",t.style.animation="ripple 0.6s linear",t.style.pointerEvents="none",l.appendChild(t),setTimeout(()=>{t.remove()},600)}function s(){r&&(r.classList.add("fade-out"),setTimeout(()=>{window.location.href="/"},500))}n&&n.addEventListener("click",o=>{d(o),setTimeout(s,300)}),a&&a.addEventListener("click",o=>{o.preventDefault(),s()});const i=o=>{(o.key==="Enter"||o.key===" ")&&(o.preventDefault(),s())};return document.addEventListener("keydown",i),()=>{document.removeEventListener("keydown",i)}},[]),e.jsxs(e.Fragment,{children:[e.jsxs(f,{children:[e.jsx("title",{children:"Kiminou Knox | Entry"}),e.jsx("meta",{name:"robots",content:"noindex,nofollow"})]}),e.jsx("style",{dangerouslySetInnerHTML:{__html:`
        :root {
          --hotspot-left: 18%;
          --hotspot-top: 80%;
          --hotspot-width: 15%;
          --hotspot-height: 20%;
          --bg: #0d0d0f;
          --fg: #fff;
          --accent: #ffd400;
        }

        .splash-page {
          height: 100vh;
          display: grid;
          place-items: center;
          overflow: hidden;
          background: var(--bg);
          color: var(--fg);
        }

        .splash {
          position: relative;
          width: 100vw;
          height: 100vh;
          overflow: hidden;
          background: #111;
          animation: rise .7s cubic-bezier(.2,.9,.2,1) both;
        }
        
        @keyframes rise { 
          from { 
            opacity: 0; 
            transform: translateY(16px) scale(.985); 
          } 
          to { 
            opacity: 1; 
            transform: translateY(0) scale(1); 
          } 
        }

        .art {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          filter: saturate(1.15) contrast(1.05);
          user-select: none;
          -webkit-user-drag: none;
        }


        .hotspot {
          position: absolute;
          left: var(--hotspot-left);
          top: var(--hotspot-top);
          width: var(--hotspot-width);
          height: var(--hotspot-height);
          transform: translate(-50%, -50%);
          cursor: pointer;
          border-radius: 50%;
          background: rgba(255,212,0,.08);
          border: 2px solid rgba(255,212,0,.2);
          backdrop-filter: blur(2px);
          transition: all .25s ease;
          animation: glow 2s ease-in-out infinite alternate;
        }
        
        .hotspot:hover {
          background: rgba(255,212,0,.2);
          border-color: rgba(255,212,0,.6);
          transform: translate(-50%, -50%) scale(1.1);
        }
        
        @keyframes glow {
          0% { 
            box-shadow: 0 0 20px rgba(255,212,0,.3); 
          }
          100% { 
            box-shadow: 0 0 40px rgba(255,212,0,.6), 0 0 60px rgba(255,212,0,.3); 
          }
        }

        @keyframes ripple {
          to {
            transform: scale(4);
            opacity: 0;
          }
        }

        .enter-btn {
          position: absolute;
          left: var(--hotspot-left);
          top: var(--hotspot-top);
          transform: translate(-50%, -50%);
          padding: .5rem 1rem;
          background: var(--accent);
          color: var(--bg);
          border: none;
          border-radius: 25px;
          font-weight: 700;
          cursor: pointer;
          transition: all .2s ease;
          text-decoration: none;
          display: inline-block;
          font-size: 0.9rem;
          letter-spacing: 0.05em;
          box-shadow: 0 4px 15px rgba(255,212,0,.4);
          z-index: 10;
        }

        /* Mobile responsiveness for iPhone and small screens */
        @media (max-width: 768px) {
          :root {
            --hotspot-left: 18%;
            --hotspot-top: 75%;
            --hotspot-width: 20%;
            --hotspot-height: 15%;
          }
          
          .enter-btn {
            padding: .4rem .8rem;
            font-size: 0.8rem;
          }
          
          .hotspot {
            border-width: 1px;
          }
        }

        @media (max-width: 480px) {
          :root {
            --hotspot-left: 20%;
            --hotspot-top: 70%;
            --hotspot-width: 25%;
            --hotspot-height: 20%;
          }
          
          .enter-btn {
            padding: .35rem .7rem;
            font-size: 0.75rem;
          }
        }
        
        .enter-btn:hover {
          background: #ffdf33;
          transform: translate(-50%, -50%) scale(1.1);
          box-shadow: 0 6px 20px rgba(255,212,0,.6);
        }

        .fade-out {
          animation: fadeOut .5s ease-in-out forwards;
        }
        
        @keyframes fadeOut {
          to {
            opacity: 0;
            transform: scale(0.95);
          }
        }
      `}}),e.jsx("div",{className:"splash-page",id:"main-content",children:e.jsxs("div",{className:"splash",id:"splash",children:[e.jsxs("picture",{children:[e.jsx("source",{srcSet:"/kiminou-knox-basketball-player-interactive.webp",type:"image/webp"}),e.jsx("img",{src:"/kiminou-knox-basketball-player-interactive.png",alt:"Kiminou Knox — Basketball Athlete, Author, Entrepreneur. Click to Enter.",className:"art"})]}),e.jsx("div",{className:"hotspot",id:"hotspot"}),e.jsx("button",{className:"enter-btn",id:"enterBtn",children:"ENTER"})]})})]})}export{g as default};
