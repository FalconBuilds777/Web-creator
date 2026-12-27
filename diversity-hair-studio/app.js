{
const $=id=>document.getElementById(id),MAIL='diversity.hair@gmail.com';
const OPTS={
 hair:['radio',['Straight','Wavy','Curly','Coily']],
 long:['radio',['Short','To the shoulders','Longer']],
 what:['checkbox',['Cut','Colour','Keratin smoothing','Style for an event','Advice first']],
 who:['radio',['I’m new','Rachel Van Osch','Krystal Finlayson','Rachel Burke','Sonya Bridge','Chantal Gauthier','Quinn Duma','Taylor Neufeld']]};
const SAY={Cut:'a cut',Colour:'colour','Keratin smoothing':'keratin smoothing','Style for an event':'a style for an event'};
for(const k in OPTS){const [type,list]=OPTS[k];for(const v of list){
  const l=document.createElement('label'),n=document.createElement('input'),e=document.createElement('em');
  l.className='o';n.type=type;n.name=k;n.value=v;e.textContent=v;l.append(n,e);$(k).append(l)}}
const locks=[...document.querySelectorAll('[name=lock]')];
const all=k=>[...$(k).querySelectorAll(':checked')].map(n=>n.value),val=k=>$(k).value.trim();
const join=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
function message(){
  const [hair]=all('hair'),[long]=all('long'),[who]=all('who'),what=all('what'),want=what.filter(w=>SAY[w]).map(w=>SAY[w]),out=[];
  out.push(want.length?`Hi, I’d like to book ${join(want)}.`:'Hi, I’d like to book an appointment.');
  if(what.includes('Advice first'))out.push('I’d like some advice first.');
  const len={Short:'short','To the shoulders':'shoulder length',Longer:'past my shoulders'}[long];
  if(hair||len)out.push(`My hair is ${join([hair?.toLowerCase(),len].filter(Boolean))}.`);
  if(who)out.push(who==='I’m new'?'I’m new, so please suggest a stylist.':`My stylist is ${who}.`);
  if(val('days'))out.push('Days that suit me: '+val('days'));
  if(val('more'))out.push(val('more'));
  const sign=[val('name'),val('phone')].filter(Boolean).join(', ');
  if(sign)out.push(sign);
  return out.join('\n');
}
function render(){
  const t=message(),[hair]=all('hair');
  $('msg').textContent=t;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Appointment request')}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`;
  $('go').textContent=hair?`Book for ${hair.toLowerCase()} hair`:'Book a visit';
}
locks.forEach(n=>n.addEventListener('change',()=>{$('hair').querySelector(`[value=${n.value}]`).checked=true;render()}));
$('form').addEventListener('input',e=>{if(e.target.name==='hair')locks.find(n=>n.value===e.target.value).checked=true;render()});
$('form').addEventListener('submit',e=>e.preventDefault());
$('copy').onclick=async()=>{
  let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy it',1800)};
// the browser can bring back earlier choices on reload
const kept=locks.find(n=>n.checked);if(kept)$('hair').querySelector(`[value=${kept.value}]`).checked=true;
render();
}
