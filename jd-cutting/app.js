const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
// id, picture, label, how it reads in the email
const JOBS = [
  ['grass', 'tractor', 'Grass', 'Grass'], ['wood', 'saw', 'Wood or logs', 'Wood or logs'], ['seed', 'seed', 'Seed for bare patches', 'Seed for bare patches'],
  ['flowers', 'flowers', 'Flowers', 'Flowers'], ['shrubs', 'shrubs', 'Shrubs or trees', 'Shrubs or trees'], ['machine', 'mower', 'A mower, chain saw or tractor', 'A mower, chain saw or tractor']
];
const on = new Set(); let yard = null;

// Never take more than a third off at once, and stop at 3 inches.
const cuts = h => { let n = 0; while (h > 3.01) { h = Math.max(3, h * 2 / 3); n++; } return n; };
function write() {
  const h = +$('#inch').value, n = cuts(h), where = $('#where').value.trim(), more = $('#more').value.trim();
  $('#tall').hidden = !on.has('grass');
  $('#inches').textContent = `${h} in (${Math.round(h * 2.54)} cm)`;
  $('#plan').textContent = n === 0 ? 'Short enough. No cut needed yet.' : n === 1 ? 'One cut should do it.' : `Plan on ${n} cuts, so the lawn can recover in between.`;
  const list = JOBS.filter(j => on.has(j[0])).map(j => `• ${j[3]}${j[0] === 'grass' ? `, about ${h} inches tall` : ''}`);
  $('#msg').textContent = `Hi Rob,\n\n${list.length ? `Could you give me a price for:\n${list.join('\n')}` : 'Could you give me a price?'}${where ? `\n\nWhere: ${where}` : ''}${more ? `\n\n${more}` : ''}\n\nThanks!`;
}
$('#jobs').append(...JOBS.map(([id, pic, label]) => {
  const l = document.createElement('label'); l.innerHTML = `<img src="img/${pic}.webp" alt="" width="52" height="52"><span></span><input type="checkbox">`; l.children[1].textContent = label;
  l.lastChild.id = 'job-' + id; l.lastChild.onchange = e => { e.target.checked ? on.add(id) : on.delete(id); yard?.set(id, e.target.checked); write(); }; return l;
}));
$('#form').addEventListener('input', write);
$('#form').onsubmit = e => { e.preventDefault(); location.href = `mailto:jdcutting1957@gmail.com?subject=${encodeURIComponent('Price request')}&body=${encodeURIComponent($('#msg').textContent)}`; $('#note').textContent = 'If nothing opened, copy it and email jdcutting1957@gmail.com.'; };
$('#copy').onclick = async () => { try { await navigator.clipboard.writeText($('#msg').textContent); $('#note').textContent = 'Copied.'; } catch { getSelection().selectAllChildren($('#msg')); $('#note').textContent = 'The text is selected. Copy it from there.'; } };
write();

// The yard shows what was ticked. It loads only when someone gets near it.
const see = $('.see'); let seen = false;
const go = () => yard?.run(seen && !document.hidden);
document.addEventListener('visibilitychange', go);
const near = new IntersectionObserver(async ([e]) => {
  if (!e.isIntersecting) return; near.disconnect();
  try {
    const { makeYard } = await import('./yard.js?v=2'); yard = makeYard($('#yard'), { still }); on.forEach(id => yard.set(id, true));
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe(see);
    if (/[?&]test/.test(location.search)) window.testYard = yard;
  } catch (err) { console.warn(err); see.hidden = true; }
}, { rootMargin: '500px' });
near.observe(see);
