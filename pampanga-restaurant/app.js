const $ = id => document.getElementById(id);

const parts = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Winnipeg', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'
}).formatToParts(new Date()).reduce((all, p) => ({ ...all, [p.type]: p.value }), {});
const hour = +parts.hour;
$('open').textContent = hour >= 7 && hour < 14 ? 'Open today until 2\u00a0p.m.'
  : hour < 7 ? 'Opens today at 7\u00a0a.m.' : 'Opens tomorrow at 7\u00a0a.m.';
$('date').min = `${parts.year}-${parts.month}-${parts.day}`;

$('guests').addEventListener('input', () => { $('over').hidden = !(+$('guests').value > 200); });

$('form').addEventListener('submit', event => {
  event.preventDefault();
  const kind = $('kind').value;
  const date = $('date').value && new Date($('date').value + 'T12:00').toLocaleDateString('en-CA', { dateStyle: 'full' });
  const rows = [['Event', kind], ['Date', date], ['Guests', $('guests').value], ['Food', $('food').value], ['Name', $('who').value], ['Phone', $('phone').value]];
  const body = 'Hi, I’d like to ask about the banquet hall.\n\n' + rows.filter(r => r[1]).map(r => r.join(': ')).join('\n');
  location.href = 'mailto:pampanga05@hotmail.com?subject=' + encodeURIComponent('Hall request: ' + kind) + '&body=' + encodeURIComponent(body);
});
