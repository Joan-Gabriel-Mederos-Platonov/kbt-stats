// Capa visual Hextech / Grieta del Invocador. Solo CSS: se carga después de PAGE_CSS y no contiene lógica.
// Oro = rango y selección. Cian arcano = energía y victoria. En lo que se mueve: solo transform, opacity y clip-path.
const RUNE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400' fill='none' stroke='%23000' stroke-width='1.2'%3E%3Ccircle cx='200' cy='200' r='196'/%3E%3Ccircle cx='200' cy='200' r='178' stroke-width='7' stroke-dasharray='2 13.53'/%3E%3Ccircle cx='200' cy='200' r='160'/%3E%3Cpath d='M200 40 338.6 120V280L200 360 61.4 280V120Z'/%3E%3Cpath d='M200 40 338.6 280H61.4ZM200 360 61.4 120H338.6Z' stroke-width='.8'/%3E%3Ccircle cx='200' cy='200' r='80'/%3E%3Cpath d='M200 146 222 200 200 254 178 200Z'/%3E%3C/svg%3E\")";

export const HEXTECH_CSS = `
:root{
  --panel:#0b1a30;--panel-hi:#10243e;
  --edge:rgba(200,155,60,.24);--edge-hi:rgba(200,155,60,.62);
  --ease-out:cubic-bezier(.23,1,.32,1);--ease-io:cubic-bezier(.77,0,.175,1);
  --t-press:.14s;--t-fast:.2s;--t-in:.38s;
  --plate:linear-gradient(180deg,#f0dca4,#c89b3c 58%,#a37a2b);
}
[data-theme="light"]{--panel:#fffdf8;--panel-hi:#fff;--edge:rgba(120,90,40,.3);--edge-hi:rgba(120,90,40,.7);--plate:linear-gradient(180deg,#f4e2ae,#e3c170)}

/* ---------- Atmósfera ---------- */
/* body pintaba su fondo por encima de la capa ambiental: con su propio contexto, el fondo animado por fin se ve */
body{isolation:isolate;background:radial-gradient(1200px 560px at 50% -160px,rgba(10,200,185,.10),transparent 70%),linear-gradient(180deg,#04111f 0,var(--abyss) 900px)}
[data-theme="light"] body{background:radial-gradient(1200px 560px at 50% -160px,rgba(10,168,156,.10),transparent 70%),var(--abyss)}
.aurora::before{left:-30vmax;top:-34vmax;background:radial-gradient(circle,rgba(10,200,185,.10),transparent 62%)}
.aurora::after{right:-30vmax;top:16vmax;background:radial-gradient(circle,rgba(3,120,171,.13),transparent 62%)}
/* La antigua rejilla pasa a ser neblina de la Grieta */
.aurora .grid{inset:auto -30% 0;height:46vh;opacity:1;-webkit-mask-image:none;mask-image:none;background:
  radial-gradient(38% 60% at 22% 78%,rgba(120,190,205,.075),transparent 70%),
  radial-gradient(44% 52% at 58% 88%,rgba(90,160,190,.07),transparent 70%),
  radial-gradient(34% 56% at 86% 74%,rgba(200,155,60,.045),transparent 70%)}
/* Polvo Hextech: rombos, y menos cantidad */
.aurora .pt{border-radius:0;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);width:5px;height:7px;background:var(--gold)}
.aurora .pt.p1{width:4px;height:6px;background:var(--cyan)}
.aurora .pt.p2{width:6px;height:9px;background:#e8c877}
.aurora .pt.p3{width:4px;height:5px;background:#5fd6e0}
.aurora .pt:nth-of-type(n+11){display:none}
/* Círculos rúnicos */
.aurora .rune{border:0;border-radius:0;background:var(--gold);opacity:.07;-webkit-mask:${RUNE} center/contain no-repeat;mask:${RUNE} center/contain no-repeat}
.aurora .rune::after{content:none}
.aurora .r0{width:64vmin;height:64vmin;right:-14vmin;top:20vh}
.aurora .r1{width:46vmin;height:46vmin;left:-16vmin;top:52vh;background:var(--cyan)}
.aurora .r2{display:none}
[data-theme="light"] .aurora .rune{opacity:.09}
[data-theme="light"] .aurora::after{background:radial-gradient(circle,rgba(3,120,171,.08),transparent 62%)}
[data-theme="light"] .aurora .grid{opacity:.5}

/* Silueta de la Grieta tras la cabecera */
.rift{position:absolute;z-index:-1;top:0;left:0;right:0;height:470px;overflow:hidden;pointer-events:none;
  -webkit-mask-image:linear-gradient(180deg,transparent,#000 34%,#000 70%,transparent);mask-image:linear-gradient(180deg,transparent,#000 34%,#000 70%,transparent)}
.rift svg{position:absolute;inset:0;width:100%;height:100%}
.rf-far{fill:#0c2338}.rf-mid{fill:#0a1c30}.rf-near{fill:#04101c}
.rf-stone{fill:#11304a}.rf-nexus .rf-stone{fill:#123450}
.rf-edge{fill:none;stroke:rgba(200,155,60,.38);stroke-width:1.6}
.rf-core{fill:#0ab5aa}.rf-mid .rf-core{opacity:.6}.rf-shade{fill:#067d83}.rf-facet{fill:none;stroke:rgba(205,250,250,.45);stroke-width:1}
.rf-glow{position:absolute;left:70.6%;top:60%;width:440px;height:440px;margin:-220px 0 0 -220px;background:radial-gradient(circle,rgba(10,200,185,.30),rgba(10,200,185,.08) 38%,transparent 66%);opacity:.7}
[data-theme="light"] .rf-far{fill:#e6ddc6}[data-theme="light"] .rf-mid{fill:#dbd0b3}[data-theme="light"] .rf-near{fill:#cdbf9b}
[data-theme="light"] .rf-stone{fill:#cfc19c}[data-theme="light"] .rf-core{fill:#6cbdb4}[data-theme="light"] .rf-shade{fill:#4fa39b}
[data-theme="light"] .rf-glow{opacity:.35}

/* Raíles laterales: pegados al borde para que no crucen las tarjetas */
@media (max-width:1620px){.rail{--ex:9px}.rail::after{display:none}}

/* ---------- Tipografía ---------- */
h1,h2,h3,h4{text-wrap:balance}
/* Marcellus queda para los títulos; toda cifra va en Barlow con ancho fijo */
.pod .place,.pos,.duo-top .big,.wk-tiles b,.kpis b,.mkpis b,.ix-tile .ix-num,.ix-big,.cal-count b,.cal-list li b,.ac-pos,.ac-badge,.combo-st strong,.hsum b,.cm-goal2 .cm-gv strong,.cm-rb strong,.ix-score{
  font-family:var(--body);font-weight:700;font-variant-numeric:lining-nums tabular-nums;letter-spacing:-.01em}
.wk-tiles b,.mkpis b,.hsum b{font-size:1.75rem;line-height:1.15}
.pos{color:var(--gold);font-size:1.15rem}
.tl b{font-family:var(--body);font-weight:700;font-size:1.5rem;font-variant-numeric:tabular-nums;opacity:1}
/* Nombres de jugador: con Barlow los «1» no se confunden con una «l» (nikpau16) */
.pod h3,.mastery h3,.banner h3,.rolecard h3,.duo-top h3,.mhead h3,.founder h3,.mbr-tx strong{font-family:var(--body);font-weight:600;letter-spacing:0}
.mastery h3,.banner h3,.rolecard h3{font-size:1.3rem}
.sec{font-size:1.7rem;letter-spacing:.02em;margin:72px 0 20px}
.lg-head{margin-top:64px}
.subsec{margin:38px 0 14px}
.kdacell,.champ .kda{font-weight:700}
.wr span,.delta,.num,.dist b,.eloc .t{font-variant-numeric:lining-nums tabular-nums}
.wr>span{font-weight:600;color:var(--text)}
.tagline{color:var(--muted)}
/* Al saltar a una sección, el título queda por debajo de la barra */
.sec,[id]{scroll-margin-top:104px}
.anchor{top:-104px}
@media (max-width:860px){.sec,[id]{scroll-margin-top:122px}.anchor{top:-122px}.sec{font-size:1.45rem;margin:54px 0 16px}}

/* ---------- Respuesta táctil ---------- */
button{transition:background-color var(--t-fast) ease,border-color var(--t-fast) ease,color var(--t-fast) ease,box-shadow var(--t-fast) ease,opacity var(--t-fast) ease,transform var(--t-press) var(--ease-out)}
.promo-btn,.pt-link,.bd-dl{transition:background-color var(--t-fast) ease,border-color var(--t-fast) ease,transform var(--t-press) var(--ease-out)}
button:active:not(:disabled),.promo-btn:active,.pt-link:active,.tools a:active{transform:scale(.97)}
button.mbr:active,.kvid:active{transform:scale(.985)}
button.on{background:var(--plate);border-color:transparent;color:#1a1405;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 2px 10px rgba(0,0,0,.3)}
button:focus-visible,a:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid var(--cyan);outline-offset:2px}
input,select{caret-color:var(--cyan)}

/* ---------- Barra superior ---------- */
.nav{border-bottom-color:transparent;box-shadow:none}
.nav.solid{background:rgba(3,12,23,.985);border-bottom-color:var(--edge);box-shadow:0 12px 28px -14px rgba(0,0,0,.7)}
.nav .links a{font-weight:500}
.nav .links a.cur{color:var(--gold-hi)}
.nav .cta{border-color:var(--edge-hi);background:linear-gradient(180deg,rgba(200,155,60,.18),rgba(200,155,60,.05));box-shadow:none}
/* Selector de modo: la placa dorada se desliza (tres columnas con proporción fija = solo hay que mover y escalar) */
.nav .seg{position:relative;display:grid;grid-template-columns:1.15fr .75fr 1.2fr;border-color:var(--edge-hi);background:rgba(1,10,19,.6);isolation:isolate}
.nav .seg:not(:has(button:nth-child(3))){grid-template-columns:1.15fr .75fr}
.nav .seg::before{content:"";position:absolute;inset:0;z-index:-1;transform-origin:0 50%;background:var(--plate);transform:translateX(0) scaleX(.371)}
.nav .seg:has(button:nth-child(2).on)::before{transform:translateX(37.1%) scaleX(.242)}
.nav .seg:has(button:nth-child(3).on)::before{transform:translateX(61.3%) scaleX(.387)}
.nav .seg:not(:has(button:nth-child(3)))::before{transform:translateX(0) scaleX(.605)}
.nav .seg:not(:has(button:nth-child(3))):has(button:nth-child(2).on)::before{transform:translateX(60.5%) scaleX(.395)}
.nav .seg button,.nav .seg button+button{border:0;text-align:center;color:var(--muted);font-weight:600}
.nav .seg button{transition:color .12s ease}
.nav .seg button:hover{background:transparent;color:var(--gold-hi)}
.nav .seg button.on{background:transparent;box-shadow:none;color:#1a1405}
.nav .seg button:focus-visible{outline-offset:-3px}
[data-theme="light"] .nav.solid{background:rgba(251,248,241,.985)}
[data-theme="light"] .nav .seg{background:rgba(255,255,255,.7)}
[data-theme="light"] .tools a.dcbtn:hover{color:#3a45b8;border-color:#5865f2}
/* Menús: nacen de su botón */
.moremenu{border-color:var(--edge-hi);border-radius:var(--r);background:var(--panel);box-shadow:0 18px 40px -8px rgba(0,0,0,.65);transform-origin:calc(100% - 34px) 0}
.moremenu a,.moremenu button{border-radius:var(--r-sm);transition:background-color .12s ease,color .12s ease}
[data-theme="light"] .moremenu{background:#fff}

/* ---------- Cabecera ---------- */
main#top>.top{padding:20px 0 24px;border-bottom-color:var(--edge);overflow-x:clip}
.mark{font-size:clamp(3rem,6.4vw,5.2rem);filter:none;animation:none;text-shadow:none}
.top::after{width:100%;height:1px;bottom:-1px;background:linear-gradient(90deg,var(--gold),rgba(10,200,185,.55) 26%,transparent 70%)}
.top::before{content:"";position:absolute;z-index:1;left:0;bottom:-2px;width:16%;height:3px;opacity:0;background:linear-gradient(90deg,transparent,var(--cyan),#d8fffb,transparent)}
.fresh{border-color:var(--edge);background:rgba(4,16,30,.8)}
.dot{background:var(--cyan)}
aside.promo{border-color:var(--edge);background:rgba(5,16,31,.93);box-shadow:0 14px 34px -14px rgba(0,0,0,.7)}
aside.promo::before{display:none}
.promo-btn{background:var(--plate)}
.promo-btn:hover{background:var(--plate);filter:brightness(1.08)}
[data-theme="light"] .promo-btn{color:#1a1405}
[data-theme="light"] .fresh{background:#fff}
.livebar,.cm-lfg,.cm-fs{border-radius:var(--r);background-color:rgba(5,16,31,.9)}
.livebar{border-color:rgba(255,90,110,.38)}
.cm-lfg{border-color:rgba(10,200,185,.32)}
.cm-fs{border-color:var(--edge)}
.cm-fav{border-radius:var(--r-sm);border-color:var(--edge)}
.live,.chip,.cm-chip{border-radius:3px}
[data-theme="light"] .livebar,[data-theme="light"] .cm-lfg,[data-theme="light"] .cm-fs{background-color:rgba(255,255,255,.86)}
[data-theme="light"] aside.promo{background:#fffdf7}

/* ---------- Títulos de sección ---------- */
.sec::before{background:var(--plate);box-shadow:none;outline:1px solid var(--edge-hi);outline-offset:3px}
.sec::after{background:linear-gradient(90deg,var(--gold),rgba(10,200,185,.5) 34%,transparent 88%);transform-origin:0 50%}
.podium-cap{margin-top:34px;font-size:1.15rem;letter-spacing:.08em}

/* ---------- Podio ---------- */
.pod{border-color:var(--edge-hi);box-shadow:0 18px 40px -18px rgba(0,0,0,.8)}
.pod .art{opacity:.82;transition:transform .7s var(--ease-out)}
.pod::after{background:linear-gradient(to top,#030d19 16%,rgba(3,13,25,.86) 38%,rgba(3,13,25,.18) 68%,rgba(3,13,25,.42))}
[data-theme="light"] .pod::after{background:linear-gradient(to top,#030d19 16%,rgba(3,13,25,.86) 38%,rgba(3,13,25,.18) 68%,rgba(3,13,25,.42))}
.pod .place{font-size:3.6rem;letter-spacing:-.04em;color:var(--gold-hi);opacity:1}
.pod.first .place{font-size:4.4rem;color:#f0dca4}
.pod h3{font-size:1.8rem}
.pod.first h3{font-size:2.15rem}
.pod .elo{font-weight:700;font-size:1.3rem;color:#e2b95c;font-variant-numeric:tabular-nums}
.pod .meta,.pod .dim{color:#a9b7c7}
.pod .sub{border-top-color:rgba(200,155,60,.3)}
.pod .sub b{font-size:1.2rem;font-weight:700}
.pod .lp b{box-shadow:none}
.pod.first{border-color:var(--gold);box-shadow:0 26px 60px -22px rgba(0,0,0,.9)}
/* Escudo del n.º 1: un aro de energía que respira por dentro del marco */
.pod.first::before{inset:0;border:0;border-radius:inherit;z-index:1;opacity:.45;
  box-shadow:inset 0 0 0 1px rgba(240,220,164,.55),inset 0 0 0 4px rgba(10,200,185,.14),inset 0 0 46px rgba(10,200,185,.34)}

/* ---------- Superficies comunes ---------- */
.wrap,.card,.chartbox,.ix-box,.hours,.cmp,.story,.about,.aw,.cm-card,.combo,.wk-tiles>div,.mbr,.adm-card,.admin,.week .wrap{border-color:var(--edge)}
.wrap,.card,.chartbox,.ix-box,.hours,.aw,.cm-card,.combo,.wk-tiles>div,.mbr{background:linear-gradient(180deg,rgba(14,32,56,.92),rgba(8,20,38,.92));box-shadow:0 10px 26px -14px rgba(0,0,0,.65)}
.aw,.cm-card,.mbr,.mbr-th,.kvid,.hsum>div,.founder,.ix-panel,.ix-line{border-radius:var(--r)}
.wrap .wrap,.card .wrap{box-shadow:none}
.duomap .wrap{background:rgba(8,20,38,.92)}
.aw,.cm-card,.mbr,.wk-tiles>div,.combo{transition:border-color var(--t-fast) ease,transform .3s var(--ease-out)}
.card,.mtile,.ix-tile,.cx-tile,.ac-card,.pt-item,.pod{transition:border-color var(--t-fast) ease,background-color var(--t-fast) ease,transform .3s var(--ease-out)}
.wk-tiles>div{padding:16px 18px}
.wk-tiles b{color:var(--gold-hi)}
.about,.notice,.ix-tip,.qp-best,.bd-tips,.bd-warn,.adm-msg,.rl-final{border:1px solid var(--edge);border-radius:var(--r);background:rgba(200,155,60,.07)}
.combo.t-good{border-color:rgba(10,200,185,.5);box-shadow:none}
.combo.t-bad{border-color:rgba(255,90,110,.5);box-shadow:none}
.combo.t-n{border-color:var(--edge-hi);box-shadow:none}
.combos .note,.combo-ch small,.combo-st span,.combo-none span{color:var(--muted)}
.combo-ch img,.champ img,.lg-p img,.ix-pick img,.ix-tile img,.mm img,.mg img,.dr-champ img,.cx-tile img{border-radius:3px}
th{color:#d9b765;background:#0a1a2f;border-bottom-color:var(--edge-hi)}
td{border-bottom-color:rgba(120,160,200,.1)}
tbody tr:nth-child(even){background:rgba(140,190,230,.025)}
tbody tr{box-shadow:none;transition:background-color .16s ease}
tbody tr:hover{background:rgba(10,200,185,.065);box-shadow:none}
[data-theme="light"] :is(.wrap,.card,.chartbox,.ix-box,.hours,.aw,.cm-card,.combo,.wk-tiles>div,.mbr){background:rgba(255,253,248,.92);box-shadow:0 10px 24px -16px rgba(80,60,20,.4)}
[data-theme="light"] th{background:#efe6cf;color:#6b4f14}
[data-theme="light"] td{border-bottom-color:rgba(80,60,20,.12)}
[data-theme="light"] .duomap .wrap{background:rgba(255,253,248,.92)}

/* ---------- Últimas partidas ---------- */
.lg{gap:9px 14px}
.lg-g{position:relative;overflow:hidden;isolation:isolate;padding:11px 16px;border-color:color-mix(in srgb,var(--rc) 34%,transparent);box-shadow:none;
  background:linear-gradient(90deg,color-mix(in srgb,var(--rc) 20%,transparent),color-mix(in srgb,var(--rc) 4%,transparent) 34%,transparent 60%),rgba(9,22,40,.92);transition:border-color var(--t-fast) ease}
.lg-r b{font-size:1.06rem;font-weight:700;letter-spacing:.01em}
.lg-p .plink{font-size:1rem}
.lg-p small{font-size:.8rem}
.lg-p small b{font-size:1rem;font-weight:700;color:var(--gold-hi);letter-spacing:.01em}
.lg-k{margin-left:5px}
.lg-p img{width:40px;height:40px}
/* Barrido de luz (slash) al pasar el ratón: cruza una vez y vuelve a su sitio sin verse */
.lg-g::after{content:"";position:absolute;z-index:1;top:-20%;bottom:-20%;left:0;width:26%;pointer-events:none;transform:translateX(-140%) skewX(-20deg);
  background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--rc) 26%,transparent) 62%,rgba(255,255,255,.2) 92%,transparent)}
[data-theme="light"] .lg-g{background:linear-gradient(90deg,color-mix(in srgb,var(--rc) 15%,transparent),transparent 50%),rgba(255,253,248,.94)}

/* ---------- Clasificación ---------- */
.rank .wr i,.champ .wr i,.wr i{height:6px;border-radius:3px;overflow:hidden}
.wr i{background:rgba(255,90,110,.62)}
.wr i b{border-radius:0;transition:none}
.lp b{transition:none}
.form i{border-radius:2px;width:8px;height:12px}
.rank .form i{width:7px;height:13px}
.rank .plink{font-size:1.03rem}
.streak,.badge,.mtile .lvl,.promo-tag{border-radius:3px}
@media (min-width:1400px) and (max-width:1620px){.rank th,.rank td{padding:13px 8px}.rank .pos{width:34px}.rank .wr i{width:44px}.rank :is(th,td):last-child{padding-right:14px}}

/* ---------- Maestrías y campeones ---------- */
.mtile{border-radius:var(--r-sm);border-color:var(--edge)}
.mtile.top1{border-color:var(--edge-hi)}
.mtile img{opacity:.92;transition:transform .6s var(--ease-out)}
.mtile::after{background:linear-gradient(to top,rgba(3,13,25,.96) 8%,rgba(3,13,25,.72) 30%,transparent 66%)}
.mtile .mp{color:#e2b95c;font-weight:600}
.banner{height:112px}
.banner img{opacity:.78;transition:transform .7s var(--ease-out)}
.banner::after{background:linear-gradient(to top,#0e2038 4%,rgba(14,32,56,.62) 42%,transparent 82%)}
[data-theme="light"] .banner::after{background:linear-gradient(to top,#0c1b2e 4%,rgba(12,27,46,.6) 42%,transparent 82%)}
.champ{border-top-color:rgba(120,160,200,.1);transition:background-color .16s ease}

/* ---------- Dúos, equipo, premios ---------- */
.duo-top{border-color:var(--edge-hi);background:linear-gradient(100deg,rgba(200,155,60,.2),rgba(10,24,43,.94) 52%)}
[data-theme="light"] .duo-top{background:linear-gradient(100deg,rgba(200,155,60,.24),rgba(255,253,248,.94) 52%)}
.duo-top .big{font-size:2.9rem;color:var(--gold-hi)}
.duo-top .big small{font-weight:500;letter-spacing:0}
.duo-top h3{font-size:1.75rem}
.dm td{border-radius:3px}
.cm-bar,.rbar i,.ix-rbar,.ix-hbar,.ac-bar,.adm-meter{border-radius:3px;overflow:hidden}
.ix-tile .ix-num{color:var(--gold-hi)}
.aw .win span{color:var(--gold-hi)}
.ix-chips button{border-radius:var(--r-sm)}

/* ---------- Historia ---------- */
.story{border-color:var(--edge-hi);box-shadow:none;background:radial-gradient(900px 380px at 12% -10%,rgba(200,155,60,.16),transparent 70%),radial-gradient(760px 420px at 100% 100%,rgba(10,200,185,.10),transparent 70%),rgba(7,19,36,.94)}
.story::before{content:"";right:-90px;top:-110px;width:520px;height:520px;background:var(--gold);opacity:.1;-webkit-mask:${RUNE} center/contain no-repeat;mask:${RUNE} center/contain no-repeat}
[data-theme="light"] .story{background:radial-gradient(900px 380px at 12% -10%,rgba(200,155,60,.2),transparent 70%),rgba(255,253,248,.94)}
.tl{position:relative;border-image:none;border-top:2px solid var(--edge)}
.tl::before{content:"";position:absolute;left:0;right:0;top:-2px;height:2px;background:linear-gradient(90deg,var(--gold),var(--cyan));transform-origin:0 50%}
.kpis b{color:var(--gold-hi)}
.founder{border-color:var(--edge)}

/* ---------- Ventanas ---------- */
.mbox,.app-win,.kvmodal .mbox,.mnt-box{border-color:var(--edge-hi);border-radius:var(--r-lg);box-shadow:0 34px 80px -20px rgba(0,0,0,.85)}
.mbox::before,.app-win::before,.mnt-box::before{content:"";position:absolute;z-index:1;left:12%;right:12%;top:-1px;height:1px;background:linear-gradient(90deg,transparent,var(--cyan),transparent);pointer-events:none}
.app-head{margin:0 44px 0 0;padding:0 0 14px;background:none;border-radius:0}
[data-theme="light"] .app-head{background:none}
.app-body{padding:18px 4px 4px 0}
.mnt-box{position:relative;background:rgba(5,16,31,.95)}
.mbox{background:linear-gradient(180deg,#0d2039,#08162a 240px)}
[data-theme="light"] .mbox{background:#fffdf8}
/* Estas ventanas son oscuras en los dos temas: dentro se usan los colores del tema oscuro para que el texto se lea */
[data-theme="light"] :is(.app-win,.kvmodal .mbox,.mnt-box){color-scheme:dark;color:var(--text);
  --abyss:#010a13;--navy:#091428;--navy2:#0c1b2e;--line:#1a2b40;--goldline:#463714;--gold:#c89b3c;--gold-hi:#f0e6d2;--gold-lo:#785a28;--cyan:#0ac8b9;--neon-c:#0ac8b9;--win:#0ac8b9;--loss:#ff5a6e;--text:#e6e4dc;--muted:#9aa9ba;
  --panel:#0b1a30;--panel-hi:#10243e;--edge:rgba(200,155,60,.24);--edge-hi:rgba(200,155,60,.62)}
[data-theme="light"] .kvmodal .mbox{background:linear-gradient(180deg,#0d2039,#08162a 240px)}
[data-theme="light"] .app-win{background:linear-gradient(180deg,#07142a,#050d1a)}
[data-theme="light"] :is(.app-win,.kvmodal .mbox,.mnt-box) :is(input:not([type=color]),select){background:var(--abyss)}
[data-theme="light"] :is(.app-win,.kvmodal .mbox,.mnt-box) :is(th,.card,.wrap){background:#0a1a2f;color:#d9b765}
[data-theme="light"] :is(.app-win,.kvmodal .mbox) .wr i{background:rgba(255,90,110,.62)}
[data-theme="light"] :is(.app-win,.kvmodal .mbox) .wr i b{background:linear-gradient(90deg,#0ac8b9,#6ff7ea)}

/* ---------- Ratón: solo con puntero fino ---------- */
.card:hover,.aw:hover,.mbr:hover,.pod:hover,.mtile:hover{box-shadow:0 10px 26px -14px rgba(0,0,0,.65)}
@media (hover:hover) and (pointer:fine){
  .card:hover,.aw:hover,.cm-card:hover,button.mbr:hover,.wk-tiles>div:hover,.ix-tile:hover{border-color:rgba(10,200,185,.5)}
  .card:hover,.aw:hover,button.mbr:hover{transform:translateY(-2px)}
  .pod:hover{transform:translateY(-3px);border-color:var(--gold);box-shadow:0 26px 60px -22px rgba(0,0,0,.9)}
  .pod:hover .art{transform:scale(1.035)}
  .pod:hover .art.artup{transform:scale(1.15)}
  .card:hover .banner img:not(.artup){transform:scale(1.03)}
  .lg-g:hover{border-color:color-mix(in srgb,var(--rc) 72%,transparent)}
}
@media (hover:none){.card:hover,.aw:hover,.pod:hover,.mbr:hover,.tl:hover,.kvid:hover{transform:none}.champ:hover img,.mtile:hover img{transform:none}}

/* ---------- Movimiento ---------- */
@media (prefers-reduced-motion:no-preference){
  .nav .seg::before{transition:transform .34s var(--ease-out)}
  .moremenu{animation:hxMenu .16s var(--ease-out)}
  @keyframes hxMenu{from{opacity:0;transform:scale(.96) translateY(-4px)}}

  /* Ambiente */
  .aurora .grid{animation:hxMist 46s ease-in-out infinite alternate}
  @keyframes hxMist{from{transform:translate3d(-6%,0,0)}to{transform:translate3d(12%,-3%,0)}}
  .rf-glow{animation:hxNexus 5.5s ease-in-out infinite alternate}
  @keyframes hxNexus{from{opacity:.4;transform:scale(.94)}to{opacity:.9;transform:scale(1.05)}}
  .top::before{animation:hxPulse 7s var(--ease-io) 1.2s infinite}
  @keyframes hxPulse{0%{opacity:0;transform:translateX(-20%)}12%{opacity:1}60%{opacity:.8}78%,100%{opacity:0;transform:translateX(560%)}}
  .pod.first::before{animation:hxShield 4.2s ease-in-out infinite alternate}
  @keyframes hxShield{from{opacity:.3}to{opacity:.85}}
  .dot{animation:hxDot 2.4s ease-in-out infinite alternate}
  @keyframes hxDot{to{opacity:.4}}
  .away .rf-glow,.away .top::before,.away .pod.first::before,.bg-paused :is(.rf-glow,.top,.pod.first)::before,.bg-paused .rf-glow{animation-play-state:paused}

  /* Cambio de modo: cada modo usa su propia copia de la animación, así al cambiarlo se reproduce una vez (sin tocar el estado) */
  main[data-mode="420"]{--mi:hxInA;--mf:hxFadeA;--mb:hxFillA}
  main[data-mode="440"]{--mi:hxInB;--mf:hxFadeB;--mb:hxFillB}
  main[data-mode="9000"]{--mi:hxInC;--mf:hxFadeC;--mb:hxFillC}
  @keyframes hxInA{from{opacity:0;transform:translateY(10px)}}@keyframes hxInB{from{opacity:0;transform:translateY(10px)}}@keyframes hxInC{from{opacity:0;transform:translateY(10px)}}
  @keyframes hxFadeA{from{opacity:0}}@keyframes hxFadeB{from{opacity:0}}@keyframes hxFadeC{from{opacity:0}}
  @keyframes hxFillA{from{transform:scaleX(0)}}@keyframes hxFillB{from{transform:scaleX(0)}}@keyframes hxFillC{from{transform:scaleX(0)}}
  .pod{animation:var(--mi) .5s var(--ease-out) backwards;animation-delay:calc(var(--d,0s)*.6)}
  .lg>.lg-g{animation:var(--mi) var(--t-in) var(--ease-out) backwards}
  .lg-g:nth-child(2){animation-delay:35ms}.lg-g:nth-child(3){animation-delay:70ms}.lg-g:nth-child(4){animation-delay:105ms}.lg-g:nth-child(5){animation-delay:140ms}.lg-g:nth-child(6){animation-delay:175ms}
  .lg-g:nth-child(7){animation-delay:30ms}.lg-g:nth-child(8){animation-delay:65ms}.lg-g:nth-child(9){animation-delay:100ms}.lg-g:nth-child(10){animation-delay:135ms}.lg-g:nth-child(11){animation-delay:170ms}.lg-g:nth-child(12){animation-delay:205ms}
  .rank :is(.c-dist,.c-g,.c-wr,.c-kda)>*,.rank .c-g,.rank .c-kda,.week .wk-tiles b,.week .wk-elo,.week .delta,.card .champ{animation:var(--mf) .32s ease backwards}
  main[data-mode] .wr i b,main[data-mode] .lp b{transform-origin:0 50%;animation:var(--mb) .7s var(--ease-out) backwards}
  main[data-mode] .rv:not(.in) .wr i b{animation:none}
  .chartbox svg{animation:var(--mf) .32s ease backwards}

  /* Filtros y vistas de dúos, combos y retos: entrada corta al aparecer */
  .duomap,.combo-cols>section,.cm-list,.ix-panel{animation:hxIn .26s var(--ease-out) backwards}
  @keyframes hxIn{from{opacity:0;transform:translateY(6px)}}

  /* Huecos de secciones que aún no se han acercado: quietos (solo late el que de verdad está cargando) */
  .defer:not([role]){animation:none}

  /* Aparición al hacer scroll: corta, y en los títulos la línea se dibuja */
  .rv{transform:translateY(12px)}
  .rv.in{transition:opacity .42s ease,transform .5s var(--ease-out)}
  .card.rv.in{transition:opacity .42s ease,transform .4s var(--ease-out),border-color var(--t-fast) ease}
  .sec.rv::after{transform:scaleX(0)}
  .sec.rv::before{transform:rotate(-45deg) scale(.6)}
  .sec.rv.in::after{transform:none;transition:transform .9s var(--ease-out) .08s}
  .sec.rv.in::before{transform:rotate(45deg);transition:transform .6s var(--ease-out)}

  @media (hover:hover) and (pointer:fine){.lg-g:hover::after{transform:translateX(420%) skewX(-20deg);transition:transform .62s var(--ease-out)}}

  /* Detalles ligados al scroll (donde el navegador lo permite) */
  @supports (animation-timeline:view()){
    .rift svg{animation:hxPar linear both;animation-timeline:scroll(root);animation-range:0 620px}
    @keyframes hxPar{to{transform:translateY(70px)}}
    .story::before{animation:hxTurn linear both;animation-timeline:view()}
    @keyframes hxTurn{from{transform:rotate(-40deg)}to{transform:rotate(50deg)}}
    .tl::before{animation:hxFill linear both;animation-timeline:view();animation-range:entry 20% cover 42%}
    .tl:nth-child(2)::before{animation-range:entry 60% cover 50%}
    .tl:nth-child(3)::before{animation-range:entry 100% cover 58%}
    @keyframes hxFill{from{transform:scaleX(0)}}
  }
}

/* ---------- Móvil ---------- */
@media (hover:none),(max-width:860px){.aurora .grid,.rf-glow{animation:none}.aurora .rune{display:none}}
@media (max-width:860px){
  /* En el móvil el nexo queda a la derecha del logotipo, sin pisar el texto */
  .rift{height:360px;-webkit-mask-image:linear-gradient(180deg,transparent 12%,#000 30%,#000 62%,transparent);mask-image:linear-gradient(180deg,transparent 12%,#000 30%,#000 62%,transparent)}
  .rift svg{top:-70px;left:calc(80% - 925px);width:1309px}
  .rf-glow{left:80%;top:40%;width:300px;height:300px;margin:-150px 0 0 -150px}
  main#top>.top{padding:18px 0 18px}
  .podium-cap{margin-top:28px}
  .pod .place{font-size:3rem}.pod.first .place{font-size:3.6rem}
  .rank tr{border-color:var(--edge);border-radius:var(--r);background:linear-gradient(180deg,rgba(14,32,56,.92),rgba(8,20,38,.92))}
  .rank tr:hover{background:linear-gradient(180deg,rgba(14,32,56,.92),rgba(8,20,38,.92))}
  .rank td.pos{opacity:1;color:var(--gold)}
  [data-theme="light"] .rank tr,[data-theme="light"] .rank tr:hover{background:rgba(255,253,248,.92)}
  .story::before{width:340px;height:340px;right:-120px;top:-90px}
}
@media (max-width:560px){
  .nav .seg button{font-size:.76rem;padding:10px 0;letter-spacing:-.01em}
  .mark{font-size:3.1rem}
  .lg-g{padding:10px 13px}
  .lg-p img{width:36px;height:36px}
}
`;
