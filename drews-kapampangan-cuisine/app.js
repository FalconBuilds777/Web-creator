{
const $=id=>document.getElementById(id),MAIL='drewskapampangan@gmail.com';

// Catering request, written out as an email
for(const d of ['Sisig','Dinakdakan','Pork barbecue','Barbecue chicken','Lechon kawali','Lumpiang Shanghai','Pancit','Pinakbet','Not sure yet']){
  const l=document.createElement('label'),i=document.createElement('input'),s=document.createElement('span');
  i.type='checkbox';i.value=d;s.textContent=d;l.append(i,s);$('chips').append(l);
}
const HINT=$('hint').textContent;
const longDate=v=>new Date(v+'T12:00:00Z').toLocaleDateString('en-CA',{timeZone:'UTC',weekday:'long',month:'long',day:'numeric',year:'numeric'});
function text(){
  const picks=[...document.querySelectorAll('#chips input:checked')].map(i=>i.value),n=+$('count').value;
  return ['Hi, I’d like to ask about catering.','',`Date: ${longDate($('date').value)}`,`People: ${n}`,`Food: ${picks.join(', ')||'Not sure yet'}`,'','Can you do this, and what would it cost?','',$('who').value.trim(),$('phone').value.trim()];
}
$('form').addEventListener('submit',e=>{e.preventDefault();
  location.href=`mailto:${MAIL}?subject=${encodeURIComponent('Catering for '+longDate($('date').value))}&body=${encodeURIComponent(text().join('\r\n'))}`;
  $('hint').textContent=`If no email opened, copy the request and send it to ${MAIL}.`});
$('form').addEventListener('input',()=>$('hint').textContent=HINT);
$('copy').onclick=async()=>{
  if(!$('form').reportValidity())return;
  let ok=true;try{await navigator.clipboard.writeText(text().join('\n'))}catch{ok=false}
  $('hint').textContent=ok?`Copied. Paste it into an email to ${MAIL}.`:'Your browser blocked copying. Use the email button instead.'};

// Opening hour for each weekday from Sunday, null when closed. Always closes at 6 pm, Winnipeg time.
const OPEN=[10,null,null,8,8,8,9],DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function status(){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Winnipeg',hour:'numeric',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  const iso=`${p.year}-${p.month}-${p.day}`,d=new Date(iso+'T12:00:00Z').getUTCDay(),h=+p.hour;
  $('date').min=iso;
  [...$('hours').rows].forEach((r,i)=>r.classList.toggle('now',(i+1)%7===d));
  let s;
  if(OPEN[d]!=null&&h<18)s=h<OPEN[d]?`Opens today at ${OPEN[d]} am`:'Open today until 6 pm';
  else{let n=1;while(OPEN[(d+n)%7]==null)n++;s=`Closed now. Opens ${n===1?'tomorrow':DAYS[(d+n)%7]} at ${OPEN[(d+n)%7]} am`}
  $('status').textContent=s;
}
status();setInterval(status,60000);
}
