{
const $=id=>document.getElementById(id),MAIL='dannyrichardleblanc2478@outlook.com',v=id=>$(id).value.trim();
function message(){
  const o=[],job=v('job'),at=v('where');
  o.push('Hi, '+(job?'I need '+job:'I’d like a price for some work')+(at?' at '+at:'')+'.');
  if(v('gate'))o.push(v('gate')==='unknown'?'I haven’t measured the way in yet.':'The tightest way in is '+v('gate')+'.');
  if(v('when'))o.push(v('when')==='planning'?'There’s no rush, I’m just planning.':'I’d like it done '+v('when')+'.');
  if(v('more'))o.push(v('more'));
  const w=v('who'),t=v('tel');
  if(w||t)o.push(w&&t?`I’m ${w} and my number is ${t}.`:w?`I’m ${w}.`:`My number is ${t}.`);
  return o.join('\n\n');
}
function sync(){$('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Price request'+(v('where')?': '+v('where'):''))}&body=${encodeURIComponent(message().replace(/\n/g,'\r\n'))}`}
$('letter').addEventListener('input',sync);$('letter').addEventListener('submit',e=>e.preventDefault());
document.querySelectorAll('[data-job]').forEach(a=>a.addEventListener('click',()=>{$('job').value=a.dataset.job;sync()}));
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy the message',1800)};
sync();
}
