// Pase final: color de ambiente por modo, fondos con campeones, rachas, sincronización, preferencias y modo tranquilo.
// Las transiciones de Yasuo/Yone y Tahm Kench usan sus propios colores fijos: nada de aquí los cambia.
export const POLISH_CSS = `
/* ---------- Ambiente según el modo ---------- */
/* --q-e: energía · --q-hi: su brillo · --q-g: metal. Los colores de victoria y derrota no cambian nunca */
:root{--q-e:#0ac8b9;--q-hi:#6ff7ea;--q-g:#c89b3c;--q-top:rgba(10,200,185,.10);--q-line:rgba(10,200,185,.5)}
html[data-queue="440"]{--q-e:#22cf86;--q-hi:#9dffcd;--q-g:#4fae7f;--q-top:rgba(34,207,134,.10);--q-line:rgba(34,207,134,.5);--edge:rgba(72,178,126,.27);--edge-hi:rgba(92,196,144,.6)}
html[data-queue="9000"]{--q-e:#a566ff;--q-hi:#dcc2ff;--q-g:#cf4a72;--q-top:rgba(150,80,240,.11);--q-line:rgba(165,102,255,.55);--edge:rgba(196,74,122,.3);--edge-hi:rgba(212,88,134,.64)}
[data-theme="light"]{--q-e:#078f86;--q-hi:#05756d;--q-g:#a87a24;--q-top:rgba(10,168,156,.10);--q-line:rgba(7,143,134,.5)}
html[data-theme="light"][data-queue="440"]{--q-e:#12804f;--q-hi:#0d6a40;--q-g:#3f8a5f;--q-top:rgba(18,128,79,.10);--q-line:rgba(18,128,79,.5);--edge:rgba(40,110,72,.32);--edge-hi:rgba(40,110,72,.7)}
html[data-theme="light"][data-queue="9000"]{--q-e:#7a3fd0;--q-hi:#6a30bd;--q-g:#a8345a;--q-top:rgba(122,63,208,.09);--q-line:rgba(122,63,208,.5);--edge:rgba(150,50,90,.3);--edge-hi:rgba(150,50,90,.66)}
/* Copias registradas como color: así los degradados se funden. Solo en estas piezas, para no recalcular toda la página en cada fotograma */
@property --qe{syntax:"<color>";inherits:true;initial-value:#0ac8b9}
@property --qg{syntax:"<color>";inherits:true;initial-value:#c89b3c}
.sec,.top,.nav,.podium,.rift{--qe:var(--q-e);--qg:var(--q-g)}
.top,.podium,.rift,.nav,.nav.solid,.sec{transition:--qe .9s ease,--qg .9s ease,border-color .9s ease}
.sec.rv.in{transition:--qe .9s ease,--qg .9s ease,opacity .42s ease,transform .5s var(--ease-out)}
.wrap,.chartbox,.ix-box,.hours,.fresh,.story{transition:border-color .9s ease}
.rv.in:is(.wrap,.chartbox,.hours,.story){transition:border-color .9s ease,opacity .42s ease,transform .5s var(--ease-out)}
.aurora::before,.aurora::after{content:none}
.aurora .amb{position:absolute;inset:0;opacity:0;transition:opacity .9s ease;text-decoration:none}
.aurora .amb.on{opacity:1}
.amb.q420{background:radial-gradient(70vmax 46vmax at 4% -4%,rgba(10,200,185,.12),transparent 70%),radial-gradient(64vmax 52vmax at 104% 34%,rgba(3,120,171,.12),transparent 70%),radial-gradient(60vmax 34vmax at 30% 112%,rgba(200,155,60,.07),transparent 70%)}
.amb.q440{background:radial-gradient(70vmax 46vmax at 4% -4%,rgba(34,207,134,.13),transparent 70%),radial-gradient(64vmax 52vmax at 104% 34%,rgba(12,120,92,.17),transparent 70%),radial-gradient(60vmax 34vmax at 30% 112%,rgba(120,200,90,.06),transparent 70%)}
.amb.q9000{background:radial-gradient(70vmax 46vmax at 4% -4%,rgba(214,48,92,.13),transparent 70%),radial-gradient(64vmax 52vmax at 104% 34%,rgba(128,60,220,.17),transparent 70%),radial-gradient(60vmax 34vmax at 30% 112%,rgba(190,50,110,.07),transparent 70%)}
[data-theme="light"] .aurora .amb.on{opacity:.7}

/* ---------- Polvo y niebla: solo desde la cabecera hasta el final del podio ---------- */
.aurora.hero{position:absolute;inset:0 0 auto;height:var(--hero-h,1000px);-webkit-mask-image:linear-gradient(180deg,#000 72%,transparent);mask-image:linear-gradient(180deg,#000 72%,transparent)}
.aurora.hero .grid{inset:auto -30% 0}
.aurora.hero.off *{animation-play-state:paused!important}
/* Detrás de cifras y filas, fondo liso y oscuro */
.wrap,.lg-g,.card,.chartbox{--clean:rgba(8,20,37,.975)}
.wrap,.chartbox{background:var(--clean)}
.card{background:linear-gradient(180deg,rgba(13,30,53,.975),rgba(8,20,37,.975))}
.lg-g{background:linear-gradient(90deg,color-mix(in srgb,var(--rc) 15%,transparent),transparent 30%),var(--clean)}
[data-theme="light"] :is(.wrap,.card,.chartbox){background:rgba(255,253,248,.975)}
[data-theme="light"] .lg-g{background:linear-gradient(90deg,color-mix(in srgb,var(--rc) 13%,transparent),transparent 34%),rgba(255,253,248,.975)}

/* ---------- Fondo con el campeón del momento ---------- */
/* Se dibuja a un cuarto de tamaño y se amplía: el desenfoque cuesta muy poco */
.bdrop{position:absolute;z-index:-2;overflow:hidden;pointer-events:none}
.bdrop img{position:absolute;left:0;top:0;width:25%;height:25%;max-width:none;object-fit:cover;object-position:50% 24%;transform:scale(4);transform-origin:0 0;filter:blur(4px) saturate(1.2);opacity:0;transition:opacity 1s ease}
.bdrop img.on{opacity:var(--bo,.34)}
.podium>.bdrop{inset:-120px -28px -50px;--bo:.62;-webkit-mask-image:linear-gradient(180deg,transparent,#000 30%,#000 74%,transparent),linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(180deg,transparent,#000 30%,#000 74%,transparent),linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent);mask-composite:intersect}
.lg-head{position:relative;isolation:isolate}
.lg-head>.bdrop{inset:-62px -28px -44px;--bo:.5;-webkit-mask-image:radial-gradient(60% 50% at 40% 50%,#000,rgba(0,0,0,.62) 52%,transparent);mask-image:radial-gradient(60% 50% at 40% 50%,#000,rgba(0,0,0,.62) 52%,transparent)}
.lg-head .sec,.lg-sync{text-shadow:0 1px 10px var(--abyss)}
@media (max-width:860px){.podium>.bdrop{inset:-90px -14px -40px}.lg-head>.bdrop{inset:-40px -14px -26px}}
[data-theme="light"] .bdrop{opacity:.6}
@starting-style{.bdrop img.on{opacity:0}}

/* ---------- Rachas ---------- */
.pod.hot,.pod.first.hot{border-color:rgba(255,158,74,.8);box-shadow:0 22px 50px -20px rgba(0,0,0,.85),0 0 30px -6px rgba(255,132,44,.5)}
.pod.hot::before,.pod.first.hot::before{inset:0;z-index:1;border:0;border-radius:inherit;opacity:.6;box-shadow:inset 0 0 0 1px rgba(255,190,120,.6),inset 0 0 40px rgba(255,126,40,.36)}
.pod.cold,.pod.first.cold{border-color:rgba(146,164,188,.55)}
.pod.cold::before,.pod.first.cold::before{inset:0;z-index:1;border:0;border-radius:inherit;opacity:.6;box-shadow:inset 0 0 0 1px rgba(170,188,212,.26),inset 0 0 38px rgba(120,146,184,.26)}
.rank tr.hot,.rank tr.hot:hover{box-shadow:inset 3px 0 0 #ff9a3d,inset 0 0 0 1px rgba(255,154,61,.42),inset 0 0 22px -4px rgba(255,126,40,.34)}
.rank tr.cold,.rank tr.cold:hover{box-shadow:inset 3px 0 0 rgba(146,164,188,.6),inset 0 0 22px -6px rgba(120,146,184,.26)}
[data-theme="light"] .rank tr.hot,[data-theme="light"] .rank tr.hot:hover{box-shadow:inset 3px 0 0 #d9701a,inset 0 0 0 1px rgba(200,100,24,.42),inset 0 0 22px -4px rgba(240,130,50,.3)}
@media (max-width:860px){.rank tr.hot{border-color:rgba(255,158,74,.6)}.rank tr.cold{border-color:rgba(146,164,188,.42)}}

/* ---------- Punto de sincronización ---------- */
.beat{position:relative;background:#2ee6b8!important}
.beat::after{content:"";position:absolute;inset:0;border-radius:50%;background:#2ee6b8;opacity:0;pointer-events:none}
.dot.old,.lg-sync.old i{background:#8a8f98}
.dot.old{animation:none}
[data-theme="light"] .beat,[data-theme="light"] .beat::after{background:#0a9c80!important}
.lg-sync{white-space:nowrap}
.lg-ago::before{content:"·";margin-right:8px}

/* ---------- Preferencias: modo tranquilo y sonido ---------- */
.hd-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin-top:10px}
.hd-row .fresh{margin:0}
.prefs{display:inline-flex;align-items:center;gap:6px}
.foot .prefs{margin-top:16px}
.pf{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:30px;padding:0 11px;border:1px solid var(--edge);border-radius:99px;background:rgba(4,16,30,.8);color:var(--muted);font-size:.84rem;line-height:1}
.pf-snd{width:32px;padding:0}
.pf:hover{border-color:var(--edge-hi);background:rgba(4,16,30,.8);color:var(--text)}
.pf[aria-disabled]{cursor:default}
.pf-calm i{position:relative;flex:none;width:24px;height:13px;border:1px solid var(--edge-hi);border-radius:9px;transition:background-color .2s ease,border-color .2s ease}
.pf-calm i::after{content:"";position:absolute;left:2px;top:2px;width:7px;height:7px;background:var(--gold);transform:rotate(45deg) scale(.86);transition:transform .24s var(--ease-out),background-color .2s ease}
.pf-calm[aria-checked="true"]{color:var(--text)}
.pf-calm[aria-checked="true"] i{border-color:var(--q-e);background:color-mix(in srgb,var(--q-e) 26%,transparent)}
.pf-calm[aria-checked="true"] i::after{transform:translateX(11px) rotate(45deg) scale(.86);background:var(--q-hi)}
.pf-snd[aria-pressed="true"]{color:var(--q-hi);border-color:var(--q-line)}
[data-theme="light"] .pf{background:#fff}[data-theme="light"] .pf:hover{background:#fff}
@media (hover:none),(max-width:860px){.pf{height:40px;padding:0 14px}.pf-snd{width:44px;padding:0}}
html.tv .prefs{display:none}

@media (prefers-reduced-motion:no-preference){
  .beat{animation:none}
  .beat::after{animation:hxBeat 2.4s var(--ease-out) infinite}
  @keyframes hxBeat{0%{opacity:.65;transform:none}70%,100%{opacity:0;transform:scale(3.1)}}
  .pod.hot::before{animation:hxShield 3.4s ease-in-out infinite alternate}
  .away .dot.beat::after,.away .pod.hot::before,.bg-paused :is(.beat::after,.pod.hot::before){animation-play-state:paused}
}

/* ---------- Modo tranquilo ---------- */
/* Todo queda en su estado final: sin animaciones, sin esperas y sin capas que dependan del ratón o del scroll */
html.calm{scroll-behavior:auto}
html.calm *,html.calm *::before,html.calm *::after{animation:none!important;transition:none!important}
html.calm .rv,html.calm .rv.in{opacity:1;transform:none}
html.calm .sec.rv::after{transform:none}html.calm .sec.rv::before{transform:rotate(45deg)}
html.calm :is(.trail,.aurora .pt){display:none}
html.calm .nav::before{-webkit-backdrop-filter:none;backdrop-filter:none;background:linear-gradient(180deg,#0f2a42,#06121f 55%,#040e1a);opacity:1}
html.calm[data-theme="light"] .nav::before{background:linear-gradient(180deg,#fffdf7,#f7efdc)}
html.calm .nav .brand::before{transform:rotate(45deg)}
html.calm :is(.pod,.mtile,.aw,.founder,.duo-top,.card,.mbr,.tl):hover{transform:none}
html.calm :is(.pod:hover .art,.mtile:hover img,.card .banner img){transform:none}
html.calm .pod:hover .art.artup{transform:scale(1.12)}
html.calm :is(.pod .sub,.mtile,.banner)::before,html.calm .pod .sub::after{opacity:0!important}
`;
