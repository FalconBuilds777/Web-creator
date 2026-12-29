{
const $=id=>document.getElementById(id),MAIL='graye223@gmail.com',LOAD=12,SWELL=1.25;
let sized=false;
const opts={job:['checkbox',['Excavating','Demolition','Trucking','Trail or path','Something else']],rock:['radio',['Yes','No','Not sure']],truck:['radio',['Yes','No','Not sure']]};
for(const [name,[type,list]] of Object.entries(opts))for(const text of list){
  const l=document.createElement('label'),i=document.createElement('input'),s=document.createElement('span');
  l.className='o';i.type=type;i.name=name;i.value=text;s.textContent=text;l.append(i,s);$(name).append(l)}
const picked=n=>[...document.querySelectorAll(`[name=${n}]:checked`)].map(i=>i.value);
const dim=id=>Math.min(+$(id).max,Math.max(0,parseFloat($(id).value)||0));
const nf=n=>n.toLocaleString('en-CA',{maximumFractionDigits:n<10?1:0});
const yards=()=>dim('len')*dim('wid')*dim('dep')/27*SWELL;
const loads=()=>Math.ceil(yards()/LOAD);
const word=n=>n===1?'truckload':'truckloads';
function calc(){
  const y=yards(),n=loads();
  $('n').textContent=n.toLocaleString('en-CA');$('unit').textContent=word(n);
  $('how').textContent=y?`About ${nf(y)} cubic yards once it’s dug, because loose soil takes up around 25% more room. Based on ${LOAD} cubic yards a truck. Truck sizes vary, and rock is heavier.`:'Fill in all three sizes to see the number.';
  write()}
function write(){
  const v=id=>$(id).value.trim(),o=['Hi, can I get a price?'],j=picked('job');
  if(j.length)o.push('Work: '+j.join(', ').toLowerCase());
  if(sized&&yards())o.push(`Dig size: ${dim('len')} × ${dim('wid')} ft, ${dim('dep')} ft deep, about ${loads().toLocaleString('en-CA')} ${word(loads())}`);
  for(const [k,x] of [['Rock showing: ',picked('rock')[0]],['Dump truck access: ',picked('truck')[0]]])if(x)o.push(k+x.toLowerCase());
  for(const [k,x] of [['Where: ',v('where')],['When: ',v('when')],['Details: ',v('more')],['From: ',v('who')]])if(x)o.push(k+x);
  const m=o.join('\n');$('msg').textContent=m;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Price request')}&body=${encodeURIComponent(m.replace(/\n/g,'\r\n'))}`}
$('loads').addEventListener('input',calc);
$('use').onclick=()=>{sized=true;document.querySelector('[name=job]').checked=true;write()};
$('quote').addEventListener('input',write);$('quote').addEventListener('submit',e=>e.preventDefault());
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText($('msg').textContent)}catch{ok=false}$('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy the message',1800)};
calc();
}
