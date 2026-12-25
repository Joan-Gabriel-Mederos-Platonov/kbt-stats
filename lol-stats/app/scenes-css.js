// Estilos de las transiciones de campeones (scenes.js). Lo que se mueve usa solo transform, opacity y clip-path.
const svg = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`)}")`;
const petal = (a, b, c) => svg(40, 28, `<defs><linearGradient id='a' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='.6' stop-color='${b}'/><stop offset='1' stop-color='${c}'/></linearGradient></defs><path d='M2 16C6 3 22-1 38 9 33 12 34 14 38 18 26 29 8 28 2 16Z' fill='url(#a)'/><path d='M4 16C14 13 24 12 34 13' stroke='#fff' stroke-opacity='.45' fill='none'/>`);

export const SCENES_CSS = `
.scene{pointer-events:none}
.sc-devour{height:150vh}.sc-slash{height:130vh}
.stage{position:fixed;z-index:40;left:0;top:0;width:100%;height:100vh;height:100lvh;overflow:hidden;visibility:hidden;pointer-events:none;contain:strict}
.stage>*,.full,.full>*,.stage img,.who>*,.who3,.who3>*,.sea>*,.deep,.deep>*,.frame>*,.band>*,.side>*{position:absolute}
.stage img{display:block;max-width:none;border-radius:0;user-select:none}
.full{inset:0}
.stage:not(.on) *{animation-play-state:paused!important}
.stage .full,.who,.who3,.who3 img,.band,.side,.side i,.fog,.wave,.lum,.wind,.trail,.core,.maw,.sea,.foam,.bit,.drop,.stage img[class],.vig,.gut,.metal i{will-change:transform,opacity}
/* Niebla: dos planos que derivan solos */
.fog{left:-12%;width:124%;height:52%;opacity:0}
.fog u{position:absolute;inset:0;width:calc(100% + 1500px);background:repeat-x 0 50%/1500px 100%;animation:fog-x 46s linear infinite}
.fog.slow u{animation-duration:84s}
[data-near] .fog u{background-image:url(/escenas/niebla.webp)}[data-near] .fog.red u{background-image:url(/escenas/niebla-roja.webp)}
@keyframes fog-x{to{transform:translate3d(-1500px,0,0)}}
.lum{border-radius:50%;opacity:0}
.bit{left:0;top:0;background:center/100% 100% no-repeat}

/* ---- Tahm Kench ---- */
.tk-back::after{content:"";position:absolute;inset:-8%;background:linear-gradient(180deg,rgba(2,10,13,.35),rgba(3,20,22,.12) 45%,rgba(2,12,15,.82) 86%)}
.tk-back{background:#04100f}
.tk-f1{top:32%}.tk-f2{top:56%;height:50%}
.tk-3d{perspective:1300px;perspective-origin:50% 58%}
.tk-shade{background:radial-gradient(50% 46% at 50% 52%,rgba(0,4,6,.82),rgba(0,6,8,.5) 52%,transparent)}
.throat{border-radius:50%;opacity:0;background:radial-gradient(50% 50%,#020304 30%,rgba(8,2,6,.94) 58%,rgba(46,6,22,.5) 82%,transparent)}
.lum.tk{background:radial-gradient(circle,rgba(255,214,110,.95),rgba(255,176,46,.5) 14%,rgba(64,232,196,.24) 36%,rgba(10,200,185,.08) 56%,transparent 70%)}
.sea{left:0;width:100%;height:42vh}
.wave{left:0;background:repeat-x 0 0}
.wave.a{top:-26px;width:calc(100% + 1300px);height:46vh;background-size:1200px 100%}
.wave.b{top:-14px;width:calc(100% + 960px);height:34vh;background-size:900px 100%}
.wave.c{top:58px;width:calc(100% + 1800px);height:52vh;background-size:1700px 100%}
[data-near] .wave{background-image:url(/escenas/agua.webp)}[data-near] .wave.b{background-image:url(/escenas/agua-brillo.webp)}
[data-near] .wind,[data-near] .trail{background-image:url(/escenas/viento.webp)}
.deep{left:0;top:0;width:100%;height:46vh;overflow:hidden}
.foam{left:-30vmax;top:-34px;width:60vmax;height:70px;opacity:0;background:radial-gradient(50% 50%,rgba(214,255,246,.85),rgba(120,236,220,.42) 38%,rgba(20,150,140,.14) 66%,transparent 76%)}
.ring{left:50%;top:8px;width:64vmax;height:9vmax;margin-left:-31vmax;border:2px solid rgba(150,255,236,.55);border-radius:50%;opacity:0;animation:ring 5.4s cubic-bezier(.2,.7,.4,1) infinite}
.ring.r2{animation-delay:-1.8s}.ring.r3{animation-delay:-3.6s}
@keyframes ring{0%{transform:scale(.35);opacity:0}18%{opacity:.6}100%{transform:scale(1.25);opacity:0}}
.drop{left:0;top:0;margin:-5px;border-radius:50%;opacity:0;background:radial-gradient(50% 50% at 42% 36%,rgba(240,255,251,.95),rgba(150,240,226,.5) 40%,rgba(30,130,122,.3) 78%,rgba(190,255,244,.45))}
.fly{border-radius:50%;background:radial-gradient(circle,#eafffb,rgba(64,240,214,.9) 26%,rgba(10,200,185,.25) 56%,transparent 72%)}
.fly.gold{background:radial-gradient(circle,#fffbe6,rgba(255,206,96,.9) 26%,rgba(240,160,40,.24) 56%,transparent 72%)}
.fly.far{opacity:.42}
.bub{border-radius:50%;border:1px solid rgba(176,255,242,.5);background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.85) 0 7%,transparent 15%),radial-gradient(circle at 60% 66%,transparent 46%,rgba(90,230,212,.32) 72%)}
.vig{inset:-12%;opacity:0;background:radial-gradient(58% 56% at 50% 47%,transparent 42%,rgba(1,6,8,.62) 74%,#010608)}
.gut{inset:0;opacity:0;background:#04090b}
.maw{left:-4%;top:0;width:108%;height:66%;opacity:0;background:50% 100%/cover no-repeat}
.maw::before{content:"";position:absolute;left:0;top:-90%;width:100%;height:90.5%;background:#0e070a}
[data-near] .maw{background-image:url(/escenas/fauces.webp)}.maw.low{top:auto;bottom:0}

/* ---- Yone y Yasuo ---- */
.veil{inset:0;opacity:0;background:#02060d}
.frame{left:0;top:0;width:0;height:0;transform-origin:0 0}
.band{left:calc(var(--l)*-1);width:calc(var(--l)*2);height:var(--l);overflow:hidden}
.band.yo{top:calc(var(--l)*-1);background:#0a0716}.band.ya{top:0;background:#0b2a30}
.band.front{top:calc(var(--l)*-.62);height:calc(var(--l)*1.62);overflow:visible}
.un{left:var(--l);top:0;width:0;height:0;perspective:1500px;transform:rotate(var(--a))}
.yo .un{top:var(--l)}.front .un{top:calc(var(--l)*.62)}
.who3{left:0;top:0;width:0;height:0}
.un .fog{left:-90vw;top:-34vh;width:180vw;height:62vh;opacity:.95}
.burn{left:0;width:100%;height:42%}
.burn.r{bottom:0;background:linear-gradient(0deg,rgba(255,30,70,.22),rgba(190,10,60,.07) 30%,transparent)}
.burn.c{top:0;background:linear-gradient(180deg,rgba(255,214,130,.2),rgba(255,190,110,.05) 30%,transparent)}
.wind{left:0;top:2%;width:300%;height:62%;background:repeat-x 0 0/calc(var(--l)*.9) 100%;opacity:.8}
.side{left:0;top:0;width:0;height:0;transform-origin:calc(var(--l)*-1) 0}
.glow{left:calc(var(--l)*-1);width:calc(var(--l)*2);height:20vmin}
.glow.r{bottom:0;transform-origin:50% 100%;background:radial-gradient(52% 100% at 50% 100%,rgba(255,60,92,.85),rgba(230,14,64,.24) 22%,rgba(160,8,60,.06) 54%,transparent)}
.glow.c{top:0;transform-origin:50% 0;background:radial-gradient(52% 100% at 50% 0,rgba(150,250,255,.85),rgba(30,196,230,.22) 20%,rgba(10,150,190,.05) 48%,transparent)}
.plasma{left:calc(var(--l)*-1);top:-112px;width:calc(var(--l)*2 + 1152px);height:225px;background:repeat-x 0 0/1152px 225px}
[data-near] .plasma.r{background-image:url(/escenas/plasma-rojo.webp)}[data-near] .plasma.c{background-image:url(/escenas/plasma-cian.webp)}
.trail{left:calc(var(--l)*-1);top:-22vmin;width:calc(var(--l)*2 + 1152px);height:44vmin;background:repeat-x 0 0/1152px 100%;opacity:0}
.core{left:calc(var(--l)*-1);top:-26px;width:calc(var(--l)*2);height:52px;transform-origin:0 50%;overflow:visible}
.flash{left:-60vmax;top:-46vmin;width:120vmax;height:92vmin;opacity:0;background:radial-gradient(50% 50%,#fff,rgba(190,246,255,.62) 12%,rgba(255,90,120,.26) 34%,transparent 70%)}
.lum.yo{background:radial-gradient(circle,rgba(226,240,255,.95),rgba(84,128,255,.62) 11%,rgba(70,70,255,.26) 30%,rgba(200,30,110,.1) 52%,transparent 68%)}
.lum.ya{background:radial-gradient(50% 2.4% at 50% 50%,#fff,rgba(255,226,150,.8) 40%,transparent),radial-gradient(2.4% 50% at 50% 50%,#fff,rgba(120,246,232,.8) 40%,transparent),radial-gradient(circle,rgba(255,236,180,.62),rgba(120,240,226,.2) 26%,transparent 52%);border-radius:0}
.metal{overflow:hidden;-webkit-mask:center/100% 100% no-repeat;mask:center/100% 100% no-repeat;opacity:.95}
[data-near] .metal{-webkit-mask-image:url(/escenas/yasuo-filo.webp);mask-image:url(/escenas/yasuo-filo.webp)}
.stage:not([data-near]) .metal{display:none}
.metal i{position:absolute;left:0;top:0;width:36%;height:100%;background:linear-gradient(90deg,transparent,rgba(180,250,255,.75) 42%,#fff 50%,rgba(255,226,150,.75) 58%,transparent)}
.petal{background-image:${petal('#ffe9ef', '#f7a9c0', '#d8587f')}}.petal.b{background-image:${petal('#fff4e6', '#ffc7b8', '#e8788a')}}
.petal.near{background-image:radial-gradient(50% 50%,rgba(255,196,212,.75),rgba(240,130,160,.42) 48%,transparent)}
.ember{border-radius:50%;background:radial-gradient(50% 50%,#fff,#ff6a5c 30%,rgba(255,30,64,.5) 62%,transparent)}
.ember.c{background:radial-gradient(50% 50%,#fff,#8ff4ff 30%,rgba(40,190,230,.5) 62%,transparent)}
/* Móvil: recorrido más corto y tajo más fino */
@media (max-width:860px){.sc-devour{height:118vh}.sc-slash{height:106vh}.plasma{top:-70px;height:140px;background-size:717px 140px}.core{top:-11px;height:22px}.fog u{background-size:900px 100%}@keyframes fog-x{to{transform:translate3d(-900px,0,0)}}.wave.a{height:40vh;background-size:760px 100%}.wave.b{height:30vh}.wave.c{top:44px;background-size:1100px 100%}.foam{top:-24px;height:48px}}
html.tv .scene{display:none}
@media (prefers-reduced-motion:reduce){.scene{display:none}}
@media print{.scene{display:none}}
`;
