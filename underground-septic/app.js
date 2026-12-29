{
const $=id=>document.getElementById(id),MAIL='undergroundseptics@gmail.com',NS='http://www.w3.org/2000/svg';
const FLOW=[750,1100,1600,2000,2500];
// floor area adds 100 L a day for each 10 m² over 200 m², up to 400 m²
const O={beds:['1','2','3','4','5'],area:['Up to 2,150 sq ft','About 3,000','About 4,000'],well:['Drilled well','Dug well','Town or lake water'],shore:['Yes','No'],
 need:['New septic system','Replace an old system','Uncover the tank lids','Excavation work','Not sure'],way:['Year-round road','Seasonal road','Boat only']};
const AREA=[0,800,1800],on={beds:2,area:0,well:0,shore:0};let sized=false;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
for(const id in O)O[id].forEach((t,i)=>{const l=el('label','o'),c=el('input');c.type='radio';c.name=id;c.value=t;c.checked=on[id]===i;l.append(c,el('span','',t));$(id).append(l)});
const pick=n=>{const c=document.querySelector(`[name=${n}]:checked`);return c?{v:c.value,i:O[n].indexOf(c.value)}:null};
function sums(){const q=FLOW[pick('beds').i]+AREA[pick('area').i];return{q,tank:Math.max(3600,2*q),bed:Math.round(q/(q>3000?50:75))}}
function svg(t,a,x){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x)e.textContent=x;return e}

// An example lot, drawn in metres.
function draw(){
  const m=sums(),lake=pick('shore').i===0,w=pick('well').i,out=[],r=w===1?30:15,W=[64,43];
  const zone={class:'zone'},t=(x,y,s,c)=>out.push(svg('text',{x,y,class:c||'','text-anchor':'middle'},s));
  const defs=svg('defs',{}),cp=svg('clipPath',{id:'c'});cp.append(svg('rect',{x:0,y:0,width:72,height:50}));defs.append(cp);out.push(defs);
  const g=svg('g',{'clip-path':'url(#c)'});out.push(g);
  if(lake){g.append(svg('path',{d:'M0 0H24C22 9 25 17 23.5 26S22 42 24 50H0Z',...zone}),svg('path',{d:'M0 0H9C7 9 10 17 8.5 26S7 42 9 50H0Z',class:'lake'}))}
  if(w<2)g.append(svg('circle',{cx:W[0],cy:W[1],r,...zone}));
  g.append(svg('rect',{x:25,y:22,width:22,height:19,rx:5,...zone}));
  // bed, twice as long as it is wide
  const bw=Math.sqrt(m.bed*2),bh=bw/2,bx=36-bw/2,by=16.5-bh;
  out.push(svg('path',{d:`M36 27V24.6M36 22.4V${by+bh}`,class:'pipe'}),svg('rect',{x:bx,y:by,width:bw,height:bh,rx:.4,class:'bed'}));
  const n=Math.max(2,Math.round(bh/1.5));for(let i=0;i<n;i++){const y=by+bh*(i+.5)/n;out.push(svg('path',{d:`M${bx+.6} ${y}H${bx+bw-.6}`,class:'pipe thin'}))}
  out.push(svg('rect',{x:34.4,y:22.4,width:3.2,height:2.2,rx:.3,class:'tank'}),svg('rect',{x:30,y:27,width:12,height:9,rx:.3,class:'house'}),svg('path',{d:'M30 31.5H42',class:'ridge'}));
  t(36,34.8,'House','w');t(36,by-1.2,'Bed');out.push(svg('text',{x:38.4,y:24.4},'Tank'));
  if(lake){t(4,47,'Lake','w');t(16,47,'15 m')}
  if(w<2){out.push(svg('circle',{cx:W[0],cy:W[1],r:1.3,class:'well'}));t(W[0],W[1]+4.6,'Well');t(W[0]-(w?12:0),W[1]-(w?17:8),r+' m')}
  t(36,39.4,'5 m');
  $('lot').replaceChildren(...out);
  $('tank').textContent=m.tank.toLocaleString('en-CA')+' L';
  $('bed').textContent=m.bed+' m²';
  const far=[];if(lake)far.push('15 m from the lake');if(w<2)far.push(w?'30 m from a dug well':'15 m from a deep-cased drilled well');far.push('5 m from the house');
  $('cap').textContent='An example lot. The bed has to stay out of the orange areas: '+far.join(', ').replace(/, ([^,]*)$/,' and $1')+'. It also stays 3 m inside the lot line, and a raised bed has to be farther away.';
  write()}

function write(){
  const v=id=>$(id).value.trim(),need=pick('need'),o=['Hi, can I get a price?'];
  if(need)o.push('Job: '+need.v);
  if(sized&&(!need||need.i<2||need.i===4)){const m=sums();o.push(`House: ${pick('beds').v} bedroom${pick('beds').i?'s':''}, ${pick('area').v.toLowerCase()}${pick('area').i?' sq ft':''}`,`Water: ${pick('well').v.toLowerCase()}, ${pick('shore').i?'not on the water':'on the water'}`,`Website estimate: ${m.tank.toLocaleString('en-CA')} L tank, ${m.bed} m² bed`)}
  for(const [t,x] of [['Access',pick('way')?.v],['Where',v('where')],['When',v('when')],['Details',v('more')],['From',v('who')]])if(x)o.push(`${t}: ${x}`);
  const t=o.join('\n');$('msg').textContent=t;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Price request'+(need?': '+need.v:''))}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`}
$('size').addEventListener('change',()=>{sized=true;draw()});
$('quote').addEventListener('input',write);$('quote').addEventListener('submit',e=>e.preventDefault());
$('flag').onclick=()=>{document.querySelectorAll('[name=need]')[2].checked=true;write()};
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText($('msg').textContent)}catch{ok=false}$('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy the message',1800)};
draw();
}
