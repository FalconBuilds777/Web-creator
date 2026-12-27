// Side views, facing right, in a 320 x 150 box with the ground at y = 140.
const CARS = {
  jp: {c:'#e3265f', w:[72,250], r:23,
    b:'M14 114 16 88Q18 78 34 76L82 71Q112 45 142 42L176 42Q200 46 226 70L282 79Q304 84 306 101L306 114Z',
    g:'M96 71Q118 51 142 49L152 49 152 71ZM159 49 174 49Q194 53 212 71L159 71Z',
    over:'<path d="M12 62h40l4 7H16zM22 68h7v10h-7zM40 68h7v8h-7z" fill="#b3123f"/><path d="M230 78l34 4-8 5-28-3z" fill="#8f0d32"/>', lamp:'M284 82Q300 86 303 95L282 91Z', tail:'M16 86h20v9H15z', door:[92,158]},
  de: {c:'#35b3a4', w:[70,246], r:22,
    b:'M12 114 13 84Q14 75 26 74L78 71 102 42Q106 37 114 37L172 37Q181 37 187 43L213 71 292 75Q305 76 306 88L307 114Z',
    g:'M90 71 109 48Q111 45 116 45L138 45 138 71ZM145 45 170 45Q176 45 180 49L199 71 145 71Z',
    lamp:'M290 80h14v14h-14z', tail:'M13 82h15v13H13z', door:[84,141,204]},
  se: {c:'#f3b813', w:[70,246], r:22,
    b:'M12 114 14 76 27 37Q29 31 37 31L176 31Q185 31 190 38L217 70 294 74Q306 75 306 88L307 114Z',
    g:'M26 70 36 40 78 40 78 70ZM85 40 134 40 134 70 85 70ZM141 40 174 40Q179 40 182 44L203 70 141 70Z',
    over:'<path d="M44 31v-6h118v6" fill="none" stroke="#0c2c3d" stroke-width="4"/>', lamp:'M290 79h15v15h-15z', tail:'M14 74h8v24h-9z', door:[82,138,208]},
  gb: {c:'#1e8152', w:[88,238], r:18,
    b:'M52 118 53 78Q58 50 70 45L178 45Q188 47 194 56L206 76 250 79Q268 82 270 100L270 118Z',
    g:'M64 75Q68 57 76 53L118 53 118 75ZM125 53 172 53Q179 54 183 60L192 75 125 75Z',
    over:'<path d="M66 47Q72 36 86 36L166 36Q180 36 186 47Z" fill="#fffdf6"/>', lamp:'M252 84a8 8 0 1 0 .1 0z', tail:'M53 82h7v13h-8z', door:[121,202]},
  it: {c:'#86dcc6', w:[100,218], r:18,
    b:'M68 118Q60 92 80 76 102 40 144 38 182 38 204 74 240 78 250 98L252 118Z',
    g:'M94 74Q112 48 140 46L142 74ZM149 46Q176 47 191 74L149 74Z',
    over:'<path d="M112 43Q140 32 170 45" fill="none" stroke="#0c2c3d" stroke-width="5" stroke-linecap="round"/>', lamp:'M234 84a7 7 0 1 0 .1 0z', tail:'M71 86h8v9h-10z', door:[146,200]},
  fr: {c:'#a998e6', w:[84,240], r:20,
    b:'M42 114Q40 78 74 62 100 32 146 32 180 34 196 70L238 72Q262 74 270 92L286 98 286 114Z',
    g:'M84 68Q104 42 130 40L130 68ZM137 40 146 40Q172 42 183 68L137 68Z',
    over:'<path d="M58 108Q58 84 84 84T112 112L108 116 58 116ZM212 112Q212 82 240 82T276 104L276 112Z" fill="#8f7cd3"/>', lamp:'M262 74a8 8 0 1 0 .1 0z', tail:'M44 88h7v10h-8z', door:[133,192]},
  kr: {c:'#fbfaf3', w:[72,248], r:25,
    b:'M16 112 17 76Q20 62 36 54 56 36 90 34L148 34Q172 36 206 64L280 74Q302 79 305 96L305 112Z',
    g:'M50 63Q66 44 92 42L98 42 98 65ZM105 42 146 42 146 65 105 65ZM153 42Q172 45 194 65L153 65Z',
    over:'<path d="M46 116h178v8H46z" fill="#33525f"/>', lamp:'M268 78l32 7-1 7-26-5z', tail:'M17 74l22 3v7l-23 3z', door:[102,150,202]},
  us: {c:'#0f7c86', w:[70,246], r:27,
    b:'M10 108 10 68 128 68 135 32Q136 27 143 27L191 27Q199 27 205 35L224 64 292 68Q308 70 308 84L308 108Z',
    g:'M141 64 146 38Q147 35 151 35L164 35 164 64ZM171 35 188 35Q193 35 197 41L212 64 171 64Z',
    over:'<path d="M10 68h118v6H10z" fill="#0a5a62"/><path d="M4 108h20v8H4zM292 104h20v11h-20z" fill="#dfe8ea"/>', lamp:'M292 74h15v14h-15z', tail:'M10 76h8v18h-8z', door:[130,218]}
};
let n = 0;
export function car(id) {
  const k = CARS[id], u = 'c' + n++, y = 140 - k.r, under = id === 'se' || id === 'it';
  const wheel = x => `<g transform="translate(${x} ${y})"><circle r="${k.r}" fill="#0c2c3d"/><g class="spin"><circle r="${k.r*.64}" fill="#eef3f1"/>${[0,72,144,216,288].map(a=>`<path d="M-2.6 ${-k.r*.2}L-3.6 ${-k.r*.56}H3.6L2.6 ${-k.r*.2}z" fill="#7f98a2" transform="rotate(${a})"/>`).join('')}<circle r="${k.r*.17}" fill="#0c2c3d"/></g></g>`;
  return `<svg viewBox="0 0 320 150" aria-hidden="true"><defs><clipPath id="${u}"><path d="${k.b}"/></clipPath><linearGradient id="${u}g" x2="0" y2="1"><stop stop-color="#0f3a52"/><stop offset="1" stop-color="#3d7d9b"/></linearGradient></defs>
<g class="body">${under?k.over:''}<path d="${k.b}" fill="${k.c}"/>
<g clip-path="url(#${u})"><path d="M0 97h320v30H0z" fill="#0c2c3d" opacity=".2"/><path d="M0 72h320v5H0z" fill="#fff" opacity=".38"/>
${k.w.map(x=>`<circle cx="${x}" cy="${y}" r="${k.r+5}" fill="#08202d"/>`).join('')}</g>
<path d="${k.g}" fill="url(#${u}g)"/><g clip-path="url(#${u})"><path d="${k.door.map(x=>`M${x} 70V110`).join('')}" stroke="#0c2c3d" stroke-opacity=".35" stroke-width="1.8" fill="none"/>${k.door.slice(0,-1).map(x=>`<path d="M${x+8} 83h13" stroke="#0c2c3d" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>
${under?'':k.over||''}<path d="${k.tail}" fill="#e8352b"/><path class="lamp" d="${k.lamp}" fill="#fff3b8"/></g>${k.w.map(wheel).join('')}</svg>`;
}
