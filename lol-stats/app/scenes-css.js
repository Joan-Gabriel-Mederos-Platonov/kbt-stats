// Estilos de las transiciones de campeones (scenes.js)
export const SCENES_CSS = `
.scene{height:112vh;pointer-events:none}
.stage{position:fixed;z-index:40;left:0;top:0;width:100%;height:100vh;height:100lvh;overflow:hidden;visibility:hidden;pointer-events:none;contain:strict}
.stage>*{position:absolute}
.gut,.dark{inset:0;opacity:0}
.gut{background:radial-gradient(60% 55% at 50% 58%,#3b0a1a,#14050c 60%,#050a0e)}
.dark{background:#02070d}
.jaws,.jaw,.half,.half-art{inset:0;will-change:transform}
.jaw,.half-art{position:absolute}
/* Cada mitad sobresale un 40 % por su lado: al resbalar no se ve dónde acaba la ilustración */
.h-yone{right:-40%}.h-yasuo{left:-40%}
.jaws{transform-origin:55% 60%}
.jaw svg,.half svg,.cut{position:absolute;inset:0;width:100%;height:100%;display:block}
.jaw-rim{fill:none;stroke:#1b0710;stroke-width:5;stroke-opacity:.7}
.drop{left:52%;top:62%;border-radius:55% 45% 60% 40%;opacity:0;background:radial-gradient(circle at 34% 30%,#d9fff6,#4fb9a6 45%,#17584f)}
.half{overflow:hidden}
.h-yone{clip-path:polygon(0 0,100% 0,0 78.1%);background:#07111f}
.h-yasuo{clip-path:polygon(0 100.3%,100% 21.9%,100% 100%);background:#0b1a26}
.tall .h-yone{clip-path:polygon(0 0,100% 0,100% 28.5%,0 62.1%)}
.tall .h-yasuo{clip-path:polygon(0 71.5%,100% 37.9%,100% 100%,0 100%)}
.h-yone .half-art{transform-origin:40% 18%}.h-yasuo .half-art{transform-origin:76% 56%}
.h-yone::before,.h-yasuo::before{content:"";position:absolute;inset:0;z-index:1}
.h-yone::before{background:linear-gradient(160deg,rgba(2,8,18,.5),transparent 34%,rgba(2,8,18,.35))}
.h-yasuo::before{background:linear-gradient(340deg,rgba(2,10,18,.72),rgba(4,30,44,.24) 46%,transparent)}
.edge{z-index:2}
.edge path,.cut path{fill:none;vector-effect:non-scaling-stroke}
.edge path{stroke-width:14;stroke-opacity:.22}.edge path+path{stroke-width:3;stroke-opacity:1}
.edge.red path{stroke:#ff4d63}.edge.blue path{stroke:#6fe9ff}
.cut{opacity:0}
.cut path{stroke:#0ac8b9;stroke-width:26;stroke-opacity:.16}
.cut path:nth-child(2){stroke:#8ff5ff;stroke-width:9;stroke-opacity:.5}
.cut path:nth-child(3){stroke:#fff;stroke-width:2.5;stroke-opacity:1}
.spark{left:50%;top:50%;width:70vmin;height:70vmin;margin:-35vmin;opacity:0;background:radial-gradient(circle,rgba(255,255,255,.85),rgba(143,245,255,.4) 16%,rgba(10,200,185,.12) 40%,transparent 66%)}
.leaf{width:16px;height:7px;opacity:0;background:#d6334a;clip-path:polygon(0 50%,30% 0,100% 40%,70% 100%)}
.leaf.k{background:#7fe6e0;width:22px;height:5px}
/* Móvil: recorrido más corto y sin gotas ni hojas */
@media (max-width:860px){.scene{height:88vh}.drop,.leaf{display:none}.edge path{stroke-width:9}.edge path+path{stroke-width:2}}
html.tv .scene{display:none}
@media (prefers-reduced-motion:reduce){.scene{display:none}}
@media print{.scene{display:none}}
`;
