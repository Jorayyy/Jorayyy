const fs = require("fs");
const path = require("path");

const [inPath, outPath] = process.argv.slice(2);
if (!inPath || !outPath) {
  console.error("usage: theme-snake.js <in.svg> <out.svg>");
  process.exit(1);
}

let raw = fs.readFileSync(inPath, "utf8");
const openEnd = raw.indexOf(">");
const closeStart = raw.lastIndexOf("</svg>");
const open = raw.slice(0, openEnd + 1);
const inner = raw.slice(openEnd + 1, closeStart);
const styleEnd = inner.indexOf("</style>") + "</style>".length;
const head = inner.slice(0, styleEnd);
const content = inner.slice(styleEnd);

const VW = 936, VH = 320;
const root = open
  .replace(/viewBox="[^"]*"/, `viewBox="-44 -84 ${VW} ${VH}"`)
  .replace(/ width="[^"]*"/, ` width="${VW}"`)
  .replace(/ height="[^"]*"/, ` height="${VH}"`);

const palette = ":root{--cb:#0d0a06;--cs:#a83226;--ce:#2b2415;--c0:#2b2415;--c1:#4a3d1c;--c2:#7a6428;--c3:#b0953f;--c4:#e8d27a}";
const head2 = head.replace(/:root\{[^}]*\}/, palette);

const extraStyle = "<style>.u{display:none}.lampflicker{animation:bkflicker 7s steps(1,end) infinite}@keyframes bkflicker{0%,88%,100%{opacity:1}89%{opacity:.35}90%{opacity:1}92%{opacity:.55}93%{opacity:1}}</style>";

const defs = `<defs>
<pattern id="bkWall" width="10" height="10" patternUnits="userSpaceOnUse">
<rect width="10" height="10" fill="#a8964c"/>
<rect width="5" height="10" fill="#b3a054"/>
<rect x="5" width="1" height="10" fill="#94823e"/>
</pattern>
<linearGradient id="bkShade" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#0a0805" stop-opacity=".78"/>
<stop offset=".38" stop-color="#0a0805" stop-opacity=".05"/>
<stop offset=".7" stop-color="#0a0805" stop-opacity=".1"/>
<stop offset="1" stop-color="#0a0805" stop-opacity=".66"/>
</linearGradient>
<linearGradient id="bkCeil" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#141008"/>
<stop offset="1" stop-color="#2e2716"/>
</linearGradient>
<linearGradient id="bkFloor" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#6f5f3a"/>
<stop offset=".25" stop-color="#5a4b2c"/>
<stop offset="1" stop-color="#2a2213"/>
</linearGradient>
<radialGradient id="bkVignette" cx="50%" cy="45%" r="72%">
<stop offset=".6" stop-color="#000" stop-opacity="0"/>
<stop offset="1" stop-color="#000" stop-opacity=".55"/>
</radialGradient>
<filter id="bkLamp" x="-60%" y="-300%" width="220%" height="700%">
<feGaussianBlur stdDeviation="7"/>
</filter>
<filter id="bkGrain">
<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/>
<feColorMatrix type="saturate" values="0"/>
</filter>
<pattern id="bkCeilTile" width="46" height="21" patternUnits="userSpaceOnUse">
<rect width="46" height="21" fill="#1a150e"/>
<rect x="0" y="0" width="46" height="1" fill="#0a0805"/>
<rect x="0" y="0" width="1" height="21" fill="#0a0805"/>
</pattern>
<radialGradient id="bkPool" cx="50%" cy="0%" r="80%">
<stop offset="0" stop-color="#ffeaa0" stop-opacity=".2"/>
<stop offset="1" stop-color="#ffeaa0" stop-opacity="0"/>
</radialGradient>
<filter id="bkShadow" x="-10%" y="-30%" width="120%" height="160%">
<feGaussianBlur stdDeviation="6"/>
</filter>
</defs>`;

const lightX = [52, 272, 492, 712];
const lights = lightX.map((x, i) => {
  const cls = i === 2 ? ' class="lampflicker"' : "";
  return `<g${cls}><rect x="${x - 6}" y="-76" width="184" height="13" rx="2" fill="#0d0a06"/><rect x="${x}" y="-73" width="172" height="8" rx="4" fill="#fff6c8" opacity=".22" filter="url(#bkLamp)"/><rect x="${x}" y="-72" width="172" height="5" rx="2.5" fill="#f3e7a6"/><rect x="${x + 12}" y="-72" width="148" height="2" fill="#fffbe0"/></g>`;
}).join("");

const bg = `<g id="backrooms">
<rect x="-44" y="-84" width="${VW}" height="${VH}" fill="url(#bkWall)"/>
<rect x="-44" y="-84" width="${VW}" height="${VH}" fill="url(#bkShade)"/>
<rect x="-44" y="-84" width="${VW}" height="42" fill="url(#bkCeilTile)"/>
<rect x="-44" y="-43" width="${VW}" height="2" fill="#0a0805"/>
${lights}
<rect x="-44" y="160" width="${VW}" height="76" fill="url(#bkFloor)"/>
<rect x="-44" y="160" width="${VW}" height="76" fill="url(#bkPool)"/>
<rect x="-44" y="157" width="${VW}" height="5" fill="#2b2514"/>
<rect x="-44" y="162" width="${VW}" height="1" fill="#7a6a3e" opacity=".25"/>
<ellipse cx="180" cy="205" rx="46" ry="18" fill="#2a2213" opacity=".22"/>
<ellipse cx="620" cy="188" rx="70" ry="12" fill="#2a2213" opacity=".18"/>
<ellipse cx="820" cy="214" rx="30" ry="10" fill="#2a2213" opacity=".2"/>
<rect x="-44" y="136" width="${VW}" height="1" fill="#0a0805" opacity=".28"/>
<g><rect x="6" y="-40" width="106" height="18" rx="2" fill="#1a150e" stroke="#3a3018" stroke-width="1"/><text x="14" y="-27" font-family="ui-monospace, 'Courier New', monospace" font-size="9" letter-spacing="1.6" fill="#e8d27a">LEVEL 0</text></g>
<g><rect x="852" y="-40" width="36" height="16" rx="2" fill="#641d15"/><text x="858" y="-29" font-family="ui-monospace, 'Courier New', monospace" font-size="7" letter-spacing="1" fill="#ffd9c9">EXIT</text></g>
<rect x="-2" y="0" width="852" height="114" rx="4" fill="#0a0805" opacity=".35" filter="url(#bkShadow)"/>
</g>`;

const overlay = `<rect x="-44" y="-84" width="${VW}" height="${VH}" fill="url(#bkVignette)"/>
<rect x="-44" y="-84" width="${VW}" height="${VH}" filter="url(#bkGrain)" opacity=".07"/>
<rect x="-43.5" y="-83.5" width="${VW - 1}" height="${VH - 1}" fill="none" stroke="#0a0805" stroke-width="3"/>
<rect x="-41.5" y="-81.5" width="${VW - 5}" height="${VH - 5}" fill="none" stroke="#4a3d1c" stroke-width="1" opacity=".55"/>`;

const out = root + head2 + extraStyle + defs + bg + content + overlay + "</svg>";
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, out);
console.log("wrote", outPath, out.length, "bytes");
