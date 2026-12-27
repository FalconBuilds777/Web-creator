(function(){
const $=i=>document.getElementById(i);
/* ---------- hours, in Winnipeg time ---------- */
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],HRS=[0,0,[9,18],[9,18],[9,18],[9,17],[10,16]];
const f=h=>(h%12||12)+(h<12?' am':' pm');
const pt=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Winnipeg',weekday:'long',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
const day=DAYS.indexOf(pt.weekday),hr=+pt.hour+pt.minute/60,today=HRS[day];
let state;
if(today&&hr>=today[0]&&hr<today[1])state=`Open until ${f(today[1])}`;
else{let n=day;if(!(today&&hr<today[0]))do n=(n+1)%7;while(!HRS[n]);state=`Opens ${n==day?'today':n==(day+1)%7?'tomorrow':DAYS[n]} at ${f(HRS[n][0])}`}
$('open').textContent=state;$('when').textContent=state+'.';
$('hours').tBodies[0].innerHTML=[1,2,3,4,5,6,0].map(d=>`<tr${d==day?' class="now"':''}><th scope="row">${DAYS[d]}</th><td>${HRS[d]?f(HRS[d][0])+' to '+f(HRS[d][1]):'Closed'}</td></tr>`).join('');

/* ---------- what to say on the call ---------- */
const ITEM={boot:'a pair of boots',shoe:'a pair of shoes',bag:'a bag'},ORDER={boot:['heel','sole','zip','shaft','toe','vamp','laces','lining','counter','tongue'],bag:['handle','strap','zip','pocket','clasp','inside','corner','rings','body']};
ORDER.shoe=ORDER.boot.filter(id=>id!='zip');
const picked={boot:new Set(['heel']),shoe:new Set(['heel']),bag:new Set(['handle'])};let kind='boot';
const find=id=>PIECES[kind].find(p=>p.id==id);
function build(){
  $('piece').setAttribute('viewBox',kind=='shoe'?'40 170 580 380':'40 20 580 530');
  $('piece').innerHTML=`<defs><pattern id="lea" width="330" height="330" patternUnits="userSpaceOnUse"><image href="leather.jpg" width="330" height="330"/></pattern><filter id="lift" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#2b110a" flood-opacity=".38"/></filter></defs>`+
    PIECES[kind].map(o=>`<g class="pt" data-id="${o.id}"><g filter="url(#lift)">${o.g}</g><path d="${o.hit}" fill="transparent"/></g>`).join('')+
    PIECES[kind].map(o=>`<path class="lit" data-lit="${o.id}" d="${o.hit}"/>`).join('');
  $('chips').innerHTML=ORDER[kind].map(id=>`<button type="button" data-id="${id}">${find(id).n}</button>`).join('');
  show()}
function show(){
  const on=ORDER[kind].filter(id=>picked[kind].has(id)),s=on.map(id=>find(id).say);
  const list=s.length>1?s.slice(0,-1).join(', ')+' and '+s[s.length-1]:s[0];
  $('say').textContent=`“Hi, I have ${ITEM[kind]} to repair.${list?' '+list[0].toUpperCase()+list.slice(1)+'.':''} How much would it cost, and when could it be ready?”`;
  document.querySelectorAll('#chips button').forEach(b=>b.setAttribute('aria-pressed',picked[kind].has(b.dataset.id)));
  document.querySelectorAll('.lit').forEach(p=>p.classList.toggle('on',picked[kind].has(p.dataset.lit)))}
const toggle=e=>{const t=e.target.closest('[data-id]');if(!t)return;const s=picked[kind],i=t.dataset.id;s.has(i)?s.delete(i):s.add(i);show()};
$('chips').addEventListener('click',toggle);$('piece').addEventListener('click',toggle);
document.querySelectorAll('.pick button').forEach(b=>b.onclick=()=>{kind=b.dataset.k;document.querySelectorAll('.pick button').forEach(o=>o.setAttribute('aria-pressed',o==b));build()});
build();
})();
