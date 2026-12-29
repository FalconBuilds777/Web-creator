{
const $=id=>document.getElementById(id),MAIL='p.wilsonchipseal1@gmail.com',NS='http://www.w3.org/2000/svg';
const cut=$('cut'),slide=()=>$('ba').style.setProperty('--p',cut.value+'%');cut.oninput=slide;
if(innerWidth<821)cut.value=55;slide();
const O={wide:[['One car, 10 ft',10],['Wider, 14 ft',14],['Two cars, 20 ft',20]],pad:[['None',0],['2 cars',20],['4 cars',40]],now:[['Gravel'],['Dirt'],['Old chip seal'],['Old asphalt'],['Not sure']]};
const on={wide:0,pad:1};let sized=false;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
for(const id in O)O[id].forEach((t,i)=>{const l=el('label','o'),c=el('input');c.type='radio';c.name=id;c.value=i;c.checked=on[id]===i;l.append(c,el('span','',t[0]));$(id).append(l)});
const pick=n=>{const c=document.querySelector(`[name=${n}]:checked`);return c?O[n][+c.value]:null};
const nf=n=>n.toLocaleString('en-CA');
// Everything in the plan is in feet. The parking area is 20 ft deep and 20 or 40 ft across.
const size=()=>{const L=+$('len').value,w=pick('wide')[1],p=pick('pad')[1];return{L,w,p,a:L*w+p*20}};
function svg(t,a,...k){const e=document.createElementNS(NS,t);for(const n in a)e.setAttribute(n,a[n]);e.append(...k);return e}
function car(x,y,fill,turn){return svg('g',{transform:`translate(${x} ${y}) rotate(${turn||0})`},svg('rect',{x:-8,y:-3.2,width:16,height:6.4,rx:2,fill}),svg('path',{d:'M-4.6-2.5H-2.6V2.5H-4.6ZM1.6-2.6H4.2V2.6H1.6Z',fill:'#171b52'}))}
function draw(){
  const {L,w,p,a}=size(),pd=p?20:0,road=18,W=road+L+pd+44,H=Math.max(66,W*.44),V=Math.max(W,H/.44),y=H/2,x0=(V-W)/2+road,xe=x0+L,hx=xe+pd,s=V/100;
  const grey='#d3d6e2',k=[svg('rect',{x:x0-road-V,y:0,width:road+V,height:H,fill:'#4b4e63'}),svg('path',{d:`M${x0-road/2} 0V${H}`,stroke:'#fff','stroke-width':.5,'stroke-dasharray':'8 8'})];
  k.push(svg('rect',{x:x0-.5,y:y-w/2,width:L+1,height:w,fill:grey}));
  if(p){k.push(svg('rect',{x:xe,y:y-p/2,width:20,height:p,fill:grey}));for(let i=0;i<p/10;i++)k.push(car(xe+10,y-p/2+5+i*10,['#ffa6c9','#fff','#2b3bbd','#fff'][i]))}
  k.push(car(x0+L*.42,y+(w>=20?5:0),'#fff'));
  k.push(svg('rect',{x:hx+1,y:y-20,width:32,height:40,fill:'#fff'}),svg('path',{d:`M${hx+17} ${y-20}V${y+20}`,stroke:'#8d91ad','stroke-width':.7}));
  const t=(x,yy,q,an)=>svg('text',{x,y:yy,'font-size':s*3.4,'font-weight':700,'font-family':'Mona,sans-serif',fill:'#fff','text-anchor':an||'middle'},q);
  const ty=y+Math.max(w/2)+s*5.4;k.push(t(x0+L/2,ty,`${L} ft`));
  $('plan').setAttribute('viewBox',`0 0 ${V} ${H}`);$('plan').replaceChildren(...k);
  $('lenv').textContent=`${L} ft`;$('len').setAttribute('aria-valuetext',`${L} feet`);
  $('steps').textContent=`No tape? Walk it. That is about ${Math.round(L/2.5)} normal steps.`;
  $('area').textContent=nf(a);
  $('cap').textContent=`${L} × ${w} ft`+(p?`, plus a ${p} × 20 ft parking area`:'')+'. Drawn to scale.';
  write()}
function write(){
  const v=id=>$(id).value.trim(),n=pick('now'),o=['Hi, can I get a price for a chip seal driveway?'];
  if(n)o.push('There now: '+n[0].toLowerCase());
  if(sized){const m=size();o.push(`Size: about ${m.L} × ${m.w} ft`+(m.p?`, plus ${m.p} × 20 ft of parking`:'')+` (${nf(m.a)} sq ft)`)}
  for(const [t,x] of [['Where',v('where')],['When',v('when')],['Details',v('more')],['From',v('who')]])if(x)o.push(`${t}: ${x}`);
  const t=o.join('\n');$('msg').textContent=t;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Chip seal driveway price')}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`}
$('size').addEventListener('input',()=>{sized=true;draw()});
$('use').onclick=()=>{sized=true;write()};
$('quote').addEventListener('input',write);$('quote').addEventListener('submit',e=>e.preventDefault());
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText($('msg').textContent)}catch{ok=false}$('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy the message',1800)};
draw();
}
