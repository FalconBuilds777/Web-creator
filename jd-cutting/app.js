import { makeHeight } from './height.js';
const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---- the lawn
const TOOLS = [
  ['mower', 'Mower', 'Drag on the grass to drive.'], ['tractor', 'Tractor', 'Drag on the grass to drive.'], ['saw', 'Chain saw', 'Drag the saw across the log.'],
  ['seed', 'Seed', 'Drag over cut grass to regrow it.'], ['flowers', 'Flowers', 'Drag to plant a row.'], ['shrubs', 'Shrubs', 'Tap where you want one.']
];
let yard = null;
const pick = id => { yard?.pick(id); for (const b of $('#tools').children) b.setAttribute('aria-pressed', b.dataset.id === id); $('#hint').textContent = TOOLS.find(t => t[0] === id)[2]; };
$('#tools').append(...TOOLS.map(([id, name]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = id; b.setAttribute('aria-pressed', id === 'tractor'); b.innerHTML = '<img alt="" width="84" height="84">'; b.append(name); b.onclick = () => pick(id); return b; }));
$('#grow').onclick = () => yard?.regrow();
try {
  const { makeYard } = await import('./yard.js');
  yard = makeYard($('#yard'), { still });
  for (const b of $('#tools').children) b.firstChild.src = yard.pics[b.dataset.id];
  let seen = true; const go = () => yard.run(seen && !document.hidden);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe($('#yard')); document.addEventListener('visibilitychange', go); go();
  if (/[?&]test/.test(location.search)) window.yard = yard;
} catch (e) { console.warn(e); $('.dock').hidden = true; $('h1').textContent = 'Grass, trees and the tools to cut them.'; }

// ---- cut height
const height = makeHeight($('#blades'), $('#inch'), { still, show(h, cuts) {
  $('#inches').textContent = `${h} in (${Math.round(h * 2.54)} cm)`;
  $('#plan').textContent = !cuts.length ? 'Leave it alone. It’s short enough already.' : cuts.length === 1 ? 'One cut, straight down to 3 inches.' : `${cuts.length} cuts: ${cuts.map(c => +c.toFixed(1)).join(', then ')} inches. Let it recover in between.`;
  $('#cut').disabled = !cuts.length;
} });
$('#cut').onclick = height.cut;

// ---- message
const TOPICS = ['Grass', 'Seed', 'Flowers', 'Shrubs', 'Trees', 'Mowers', 'Chain saws', 'Tractors'], on = new Set(); let tall = '', edited = false;
const write = () => { if (edited) return; const l = TOPICS.filter(t => on.has(t)).map(t => t.toLowerCase()); const list = l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0]; $('#msg').value = `Hi Rob,\n\n${list ? `I’d like to ask about ${list}.` : 'I have a question.'}${tall ? ` My grass is about ${tall} inches tall.` : ''}\n\nThanks!`; };
$('#chips').append(...TOPICS.map(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', false); b.onclick = () => { on.has(t) ? on.delete(t) : on.add(t); b.setAttribute('aria-pressed', on.has(t)); write(); }; return b; }));
$('#msg').oninput = () => { edited = true; };
$('#tell').onclick = () => { tall = $('#inch').value; if (!on.has('Grass')) $('#chips').firstChild.click(); if (edited && !$('#msg').value.includes('inches tall')) $('#msg').value += `\n\nMy grass is about ${tall} inches tall.`; write(); };
$('#form').onsubmit = e => { e.preventDefault(); location.href = `mailto:jdcutting1957@gmail.com?subject=${encodeURIComponent('Question for J.D. Cutting')}&body=${encodeURIComponent($('#msg').value)}`; $('#note').textContent = 'If nothing opened, copy the message and email it to jdcutting1957@gmail.com.'; };
$('#copy').onclick = async () => { try { await navigator.clipboard.writeText($('#msg').value); $('#note').textContent = 'Copied.'; } catch { $('#msg').select(); $('#note').textContent = 'The message is selected. Copy it from there.'; } };
write();
