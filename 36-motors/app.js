import {read} from './vin.js';

const $ = id => document.getElementById(id);
const NEED = ['Brakes', 'Warning light', 'Strange noise', 'Won’t start', 'Oil change', 'Tires', 'Steering or suspension', 'Heating or AC', 'Something else'];
const WHEN = ['As soon as possible', 'This week', 'Next week', 'I’m flexible'];
const picked = {need: new Set(), when: new Set()};

function chips(id, list, many) {
  $(id).innerHTML = list.map(t => `<button type="button" aria-pressed="false">${t}</button>`).join('');
  $(id).onclick = e => {
    const b = e.target.closest('button'), set = picked[id]; if (!b) return;
    const had = set.has(b.textContent);
    if (!many) set.clear();
    had ? set.delete(b.textContent) : set.add(b.textContent);
    for (const x of $(id).children) x.setAttribute('aria-pressed', set.has(x.textContent));
    write();
  };
}

const HINT = $('vinsay').textContent;
let filled = ''; // what the VIN put in the model box, so typing is never overwritten
function vin() {
  const raw = $('vin').value.trim(), r = raw ? read(raw) : null;
  let say = HINT;
  if (r && r.error) say = r.error;
  else if (r) {
    const name = r.kind === 'frame' ? r.model || '' : [r.year, r.maker].filter(Boolean).join(' ');
    if (name && (!$('model').value.trim() || $('model').value === filled)) $('model').value = filled = name;
    say = r.kind === 'frame' ? `Japanese frame number${r.model ? `: ${r.model}` : ''}.`
      : r.ok ? `${name ? name + '. ' : ''}The VIN looks typed correctly.`
      : `${name ? name + '. ' : ''}The check digit doesn’t match. That’s common on cars first sold outside North America. Otherwise, look for a typo.`;
  }
  $('vinsay').textContent = say; write();
}
function write() {
  const need = [...picked.need].join(', '), when = [...picked.when][0], id = $('vin').value.trim().toUpperCase();
  const text = ['Hi 36 Motors, can I get a price?',
    $('model').value.trim() && `Car: ${$('model').value.trim()}`, id && `${/-/.test(id) ? 'Frame number' : 'VIN'}: ${id}`,
    need && `Needs: ${need}`, $('more').value.trim() && `Details: ${$('more').value.trim()}`, when && `When: ${when}`].filter(Boolean).join('\n');
  $('msg').textContent = text;
  $('text').href = `sms:+12045053636?&body=${encodeURIComponent(text)}`;
}
chips('need', NEED, true); chips('when', WHEN);
$('vin').onchange = vin;
$('vin').oninput = () => { if ([0, 17].includes($('vin').value.trim().length)) vin(); else write(); };
$('model').oninput = $('more').oninput = write;
$('form').onsubmit = e => { e.preventDefault(); vin(); };
write();
