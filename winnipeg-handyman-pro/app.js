{
const $=id=>document.getElementById(id),PHONE='+14312910025';
// what to include so a price is easier to give
const TIPS={
 'Hole in the drywall':'Put a coin beside it in the photo to show the size.',
 'TV to mount':'Include the screen size and the type of wall.',
 'Shelf to put up':'Say what it will hold.',
 'Blinds to put up':'Say how many windows.',
 'Dripping tap':'Include the brand if you can see it.',
 'Furniture to assemble':'Include the product name or a link.',
 'Light bulb I can’t reach':'Say how high the ceiling is.',
 'Loose downspout':'Say how many storeys it runs.',
 'Broken fence board':'Say how many boards, and how tall.'};
const boxes=[...document.querySelectorAll('.chips input')],picked=()=>boxes.filter(b=>b.checked).map(b=>b.value);
let near=false;
function message(){
  const a=picked(),more=$('more').value.trim(),area=$('area').value.trim(),when=$('when').value,out=[];
  if(a.length)out.push('Hi, I’d like a price for:',...a.map(x=>'- '+x));
  else out.push('Hi, I’d like a price for some work at my place.');
  if(more)out.push(more);
  if(area)out.push('Area: '+area);
  if(when)out.push('When: '+when);
  return out.join('\n');
}
function render(){
  const a=picked(),ul=$('todo');ul.replaceChildren();
  for(const x of a){const li=document.createElement('li');li.textContent=x;if(TIPS[x]){const s=document.createElement('small');s.textContent=TIPS[x];li.append(s)}ul.append(li)}
  if(!a.length){const li=document.createElement('li');li.className='e';li.textContent='Tick your jobs, or just describe them here.';ul.append(li)}
  $('sms').href=`sms:${PHONE}?&body=${encodeURIComponent(message())}`;
  $('bar').textContent=`Get a price for ${a.length} ${a.length===1?'job':'jobs'}`;$('bar').hidden=!a.length||near;
}
$('form').addEventListener('input',render);
$('form').addEventListener('submit',e=>e.preventDefault());
const seen=new IntersectionObserver(e=>{near=e[0].isIntersecting||e[0].boundingClientRect.top<0;render()},{rootMargin:'0px 0px -120px'});seen.observe($('price'));
$('copy').onclick=async()=>{
  let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy message',1800);
};
render();
}
