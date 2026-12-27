// Builds the price request from the options a customer taps.
const $ = id => document.getElementById(id);
const PHONE = '+14315888997';
const opts = {
  car: { one: true, list: [['Car', 'car'], ['SUV', 'SUV'], ['Truck', 'truck'], ['Van', 'van']] },
  inside: { list: [['Full interior', 'a full interior clean'], ['Salt stains', 'salt stains out'], ['Pet hair', 'pet hair out'], ['Spills and stains', 'spills and stains out'], ['Bad smell', 'a bad smell gone']] },
  outside: { list: [['Hand wash', 'a hand wash'], ['Wax and polish', 'wax and polish'], ['Wheels', 'the wheels cleaned']] },
  when: { one: true, list: [['This week', 'this week'], ['This month', 'this month'], ['Any time', 'any time']] }
};
const pick = { car: [], inside: [], outside: [], when: [] };

function write() {
  const jobs = [...pick.inside, ...pick.outside];
  const list = jobs.length > 1 ? jobs.slice(0, -1).join(', ') + ' and ' + jobs.at(-1) : jobs[0];
  const text = `Hi! Can I get a price for my ${pick.car[0] || 'vehicle'}?`
    + (list ? ` I need ${list}.` : '')
    + (pick.when[0] ? ` ${pick.when[0][0].toUpperCase() + pick.when[0].slice(1)} works for me.` : '')
    + ' Thanks!';
  $('msg').textContent = text;
  $('sms').href = `sms:${PHONE}?&body=${encodeURIComponent(text)}`;
  $('copy').textContent = 'Copy it';
}

for (const box of document.querySelectorAll('.chips')) {
  const k = box.dataset.k;
  for (const [label, val] of opts[k].list) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.setAttribute('aria-pressed', 'false');
    b.onclick = () => {
      const on = !pick[k].includes(val);
      if (opts[k].one) { pick[k] = []; for (const o of box.children) o.setAttribute('aria-pressed', 'false'); }
      pick[k] = on ? [...pick[k], val] : pick[k].filter(v => v !== val);
      b.setAttribute('aria-pressed', on);
      write();
    };
    box.append(b);
  }
}

$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('msg').textContent); $('copy').textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('msg')); $('copy').textContent = 'Selected'; }
};
write();
