{
const $=id=>document.getElementById(id),MAIL='joellowryexcavating@gmail.com',v=id=>$(id).value.trim();
const cmp=$('cmp');cmp.querySelector('input').addEventListener('input',e=>cmp.style.setProperty('--x',e.target.value+'%'));
const num=id=>{const n=parseFloat(v(id).replace(/,/g,''));return n>0&&isFinite(n)?n:0};
function area(){
  const l=num('len'),w=num('wid');if(!l||!w)return'';
  const a=l*w/43560;return a<.1?'under a tenth of an acre':a<.95?`about ${a.toFixed(1)} of an acre`:a<1.05?'about 1 acre':`about ${a<20?+a.toFixed(1):Math.round(a).toLocaleString('en-CA')} acres`;
}
const JOB={mulching:'some mulching',excavating:'some digging and levelling',both:'both mulching and digging',advice:'some advice on clearing'};
function message(){
  const o=[],a=area(),t=document.querySelector('[name=thick]:checked'),f=[];
  o.push(`Hi, I’d like a price for ${JOB[v('job')]||'clearing some land'}${v('where')?' at '+v('where'):''}.`);
  if(t)f.push('Growth: '+t.value);
  if(a)f.push(`Size: ${v('len')} x ${v('wid')} feet, ${a}`);else if(v('len')||v('wid'))f.push(`Size: about ${v('len')||v('wid')} feet one way`);
  if(v('use'))f.push('Use: '+v('use'));
  if(v('when'))f.push('When: '+v('when'));
  if(f.length)o.push(f.join('\n'));
  const s=[v('who'),v('tel')].filter(Boolean).join('\n');if(s)o.push(s);
  return o.join('\n\n');
}
const hint=$('acres').textContent;
function sync(){
  const a=area();$('acres').textContent=a?`That’s ${a}.`:hint;$('acres').classList.toggle('on',!!a);
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Price request'+(v('where')?': '+v('where'):''))}&body=${encodeURIComponent(message().replace(/\n/g,'\r\n'))}`;
}
$('f').addEventListener('input',sync);$('f').addEventListener('submit',e=>e.preventDefault());
document.querySelectorAll('[data-job]').forEach(a=>a.addEventListener('click',()=>{$('job').value=a.dataset.job;sync()}));
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy the message',1800)};
sync();
}
