// The boot and the bag, as separate leather pieces. to = where a piece goes when it is pulled out.
const L='url(#lea)',st=(d,x='')=>`<path d="${d}" fill="none" stroke="var(--thread)" stroke-width="3.4" stroke-dasharray="9 6" stroke-linecap="round" ${x}/>`;
const cut=(d,sh=0)=>`<path d="${d}" fill="${L}"/>${sh?`<path d="${d}" fill="#1a0703" opacity="${sh}"/>`:''}<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2"/>`;
const zip=(x1,y1,x2,y2)=>{const a=`M${x1} ${y1}L${x2} ${y2}`;return `<path d="${a}" stroke="#1f0c07" stroke-width="26" stroke-linecap="round"/><path d="${a}" stroke="#e9c476" stroke-width="13" stroke-dasharray="4 4"/><path d="${a}" stroke="#1f0c07" stroke-width="2"/>`};
const eye=(x,y)=>`<circle cx="${x}" cy="${y}" r="8" fill="#e9c476"/><circle cx="${x}" cy="${y}" r="4" fill="#2b110a"/>`;
const laceRows=[[322,118],[326,158],[331,198],[338,238],[353,276]];
window.PIECES={
boot:{first:'heel',parts:[
 {id:'tongue',n:'Tongue',to:[74,-52],d:'The padded flap under the laces. It tears where it meets the boot.',s:'“The tongue is coming loose.”',
  hit:'M284 70Q330 28 372 62L400 326 330 350Z',g:cut('M284 70Q330 28 372 62L400 326 330 350Z',.34)+st('M300 76Q332 46 358 70L380 290')},
 {id:'lining',n:'Lining',to:[-20,-82],d:'The soft layer inside. It wears through at the heel first, and then it rubs.',s:'“The lining has worn through.”',
  hit:'M134 74Q220 34 320 72L316 130H138Z',g:`<path d="M134 74Q220 34 320 72L316 150H138Z" fill="#f0cfa3"/><path d="M134 74Q220 34 320 72Q226 112 134 74Z" fill="#8c5c36"/><path d="M134 74Q220 34 320 72" fill="none" stroke="#fff3e4" stroke-width="5"/>`},
 {id:'shaft',n:'Stitching',to:[-66,-24],d:'Thread wears out long before leather does. A split seam is often just thread.',s:'“A seam has split open.”',
  hit:'M130 76Q226 112 324 74L356 276Q366 310 396 322L390 432H146Q118 280 130 76Z',
  g:cut('M130 76Q226 112 324 74L356 276Q366 310 396 322L390 432H146Q118 280 130 76Z')+st('M143 98Q226 128 304 98L332 276Q338 312 372 332')+st('M150 116Q146 220 152 300')},
 {id:'zip',n:'Zipper',to:[-150,-10],d:'If the slider still runs, it may only need a small fix. If teeth are missing, it needs a new zipper.',s:'“The zipper won’t stay closed.”',
  hit:'M196 128H240V316H196Z',g:zip(218,146,218,302)+'<path d="M209 146h18l-3 18h-12z" fill="#fbe3a7"/><path d="M214 162h8v30a4 4 0 0 1-8 0z" fill="#d3a548"/>'},
 {id:'counter',n:'Heel counter',to:[-104,22],d:'The stiff piece that holds your heel in place. When it folds, the boot feels loose.',s:'“The back has collapsed.”',
  hit:'M134 306Q202 300 238 434H146Q132 370 134 306Z',g:cut('M134 306Q202 300 238 434H146Q132 370 134 306Z',.22)+st('M148 322Q194 322 220 424')},
 {id:'vamp',n:'Upper',to:[66,-34],d:'The leather over your foot. It cracks where the boot bends, faster with road salt.',s:'“The leather is cracked across the top.”',
  hit:'M352 280Q376 322 450 336Q566 356 578 434H330Q322 350 352 280Z',g:cut('M352 280Q376 322 450 336Q566 356 578 434H330Q322 350 352 280Z',.08)+'<path d="M388 336q10 24-2 46M404 342q12 22 2 44M420 344q10 20 4 38" fill="none" stroke="#1a0703" stroke-width="3" stroke-linecap="round" opacity=".4"/>'+st('M350 306Q378 336 440 348')},
 {id:'toe',n:'Toe cap',to:[104,8],d:'It takes every curb and stair. Scuffs can be coloured, and holes need a patch.',s:'“The toe is scuffed right through.”',
  hit:'M470 340Q572 358 580 434H452Q448 382 470 340Z',g:cut('M470 340Q572 358 580 434H452Q448 382 470 340Z',.2)+st('M482 354Q462 390 466 424')+st('M492 356Q474 390 478 424')},
 {id:'laces',n:'Laces and eyelets',to:[178,-84],d:'A pulled eyelet makes the whole row loosen. A new one gets pressed in.',s:'“An eyelet pulled out.”',
  hit:'M296 100H372L404 290H330Z',g:laceRows.map(([x,y],i)=>{const n=laceRows[i+1];return `<path d="M${x-10} ${y}L${x+42} ${y-8}${n?`L${n[0]-10} ${n[1]}`:''}" fill="none" stroke="#1a0703" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/><path d="M${x-10} ${y}L${x+42} ${y-8}${n?`L${n[0]-10} ${n[1]}`:''}" fill="none" stroke="#fff3e4" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`}).join('')+laceRows.map(([x,y])=>eye(x-10,y)).join('')},
 {id:'sole',n:'Sole',to:[30,58],d:'Press the middle with your thumb. If it gives, water will soon get in.',s:'“The sole is worn thin.”',
  hit:'M136 430H588Q602 452 580 468H380Q330 468 292 460H140Z',g:'<path d="M136 430H588Q602 452 580 468H380Q330 468 292 460H140Z" fill="#33150c"/><path d="M136 430H588q5 7 5 13H137z" fill="#e2b483"/><path d="M146 437H584" stroke="#7a4524" stroke-width="3" stroke-dasharray="8 6"/>'},
 {id:'heel',n:'Heel',to:[-30,82],d:'Set the boot on a table. If it leans, the heel has worn down on one side.',s:'“The heel is worn down on one side.”',
  hit:'M138 460H284L276 524H144Z',g:'<path d="M138 460H284L276 512 144 524Z" fill="#6f3517"/><path d="M139 474H282M140 488H280" stroke="#4a200e" stroke-width="3"/><path d="M142 502L278 496 276 512 144 524Z" fill="#1f0c07"/>'}
]},
bag:{first:'handle',parts:[
 {id:'strap',n:'Strap',to:[0,-74],d:'It stretches and thins at the holes and rings, where all the weight hangs.',s:'“The strap tore at the ring.”',
  hit:'M70 236Q70 20 320 20T570 236H532Q532 56 320 56T108 236Z',g:cut('M70 236Q70 20 320 20T570 236H544Q544 44 320 44T96 236Z',.3)+'<path d="M83 226Q86 32 320 32T557 226" fill="none" stroke="var(--thread)" stroke-width="3" stroke-dasharray="8 6"/>'},
 {id:'handle',n:'Handle',to:[0,-44],d:'It cracks at the bend, then the end stitching lets go. Best caught early.',s:'“The handle is pulling out.”',
  hit:'M196 262V210Q200 96 320 96T444 210V262H400V214Q396 140 320 140T240 214V262Z',g:cut('M200 266V210Q204 100 320 100T440 210V266H406V214Q402 136 320 136T234 214V266Z')+st('M217 254V212Q221 118 320 118T423 212V254')},
 {id:'inside',n:'Lining',to:[0,-20],d:'Keys and pens find the weak spot. A torn lining can hide half your change.',s:'“The lining is ripped inside.”',
  hit:'M96 236H544L540 290H100Z',g:'<path d="M94 246Q320 206 546 246L540 300H100Z" fill="#8c5c36"/><path d="M94 246Q320 206 546 246" fill="none" stroke="#f0cfa3" stroke-width="9"/>'},
 {id:'body',n:'Body',to:[0,26],d:'Dry leather fades and cracks. Colour and conditioning can bring it back.',s:'“The leather is dry and faded.”',
  hit:'M92 252H548Q562 252 564 270L590 504Q592 540 556 540H84Q48 540 50 504L76 270Q78 252 92 252Z',g:cut('M92 252H548Q562 252 564 270L590 504Q592 540 556 540H84Q48 540 50 504L76 270Q78 252 92 252Z')+st('M98 316 78 504Q78 518 92 518H548Q562 518 562 504L542 316')},
 {id:'zip',n:'Zipper',to:[0,-6],d:'Usually the slider wears out before the teeth do.',s:'“The zipper splits behind the slider.”',
  hit:'M100 262H540V304H100Z',g:zip(122,284,518,284)+'<path d="M470 273h22l4 11-4 11h-22z" fill="#fbe3a7"/><path d="M466 280h8v0h-32a4 4 0 0 0 0 8h32z" fill="#d3a548"/>'},
 {id:'pocket',n:'Stitching',to:[0,72],d:'One loose thread becomes a row of them. Don’t pull it.',s:'“The stitching is coming undone.”',
  hit:'M190 352H450V470Q450 490 430 490H210Q190 490 190 470Z',g:cut('M190 352H450V470Q450 490 430 490H210Q190 490 190 470Z',.14)+st('M204 368V464Q204 476 216 476H424Q436 476 436 464V368')},
 {id:'clasp',n:'Clasp',to:[0,46],d:'If it won’t click, the spring or the magnet has gone.',s:'“The clasp won’t stay shut.”',
  hit:'M282 332H358V410H282Z',g:cut('M292 334H348V386Q348 408 320 408T292 386Z',.35)+'<rect x="300" y="356" width="40" height="32" rx="8" fill="#e9c476"/><rect x="306" y="361" width="28" height="9" rx="4" fill="#fff0c8"/>'},
 {id:'corner',n:'Corners',to:[0,36],d:'The first place a bag wears through. A patch here can look like it was always there.',s:'“The corners have worn through.”',
  hit:'M54 470L50 504Q48 540 84 540H128Q124 478 54 470ZM586 470L590 504Q592 540 556 540H512Q516 478 586 470Z',g:cut('M54 466L50 504Q48 540 84 540H130Q126 476 54 466Z',.3)+cut('M586 466L590 504Q592 540 556 540H510Q514 476 586 466Z',.3)+st('M62 480Q112 488 118 530')+st('M578 480Q528 488 522 530')},
 {id:'rings',n:'Rings',to:[0,14],d:'Metal wears into the leather tab that holds it.',s:'“The ring tore out of its tab.”',
  hit:'M56 216H110V290H56ZM530 216H584V290H530Z',g:[83,557].map(x=>`<path d="M${x-13} 252h26v40q0 10-13 10t-13-10z" fill="${L}"/><path d="M${x-13} 252h26v40q0 10-13 10t-13-10z" fill="#1a0703" opacity=".3"/><circle cx="${x}" cy="240" r="19" fill="none" stroke="#b98a35" stroke-width="9"/><circle cx="${x}" cy="240" r="19" fill="none" stroke="#f6d98f" stroke-width="4"/>`).join('')}
]}};
