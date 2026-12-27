(() => {
  const $ = (s) => document.querySelector(s);
  const money = (n) => '$' + n.toFixed(2);
  const order = new Map();
  const boxes = [...document.querySelectorAll('.add')];

  function draw(box) {
    const n = box.dataset.n, q = order.get(n)?.q || 0;
    box.classList.toggle('on', q > 0);
    box.innerHTML = q
      ? `<button type="button" class="minus" aria-label="One less ${n}">−</button><output>${q}</output><button type="button" class="plus" aria-label="One more ${n}">+</button>`
      : `<button type="button" class="plus" aria-label="Add ${n}">Add</button>`;
  }
  function totals() {
    let q = 0, sum = 0;
    for (const o of order.values()) { q += o.q; sum += o.q * o.p; }
    const items = q + (q === 1 ? ' item' : ' items');
    $('#order').hidden = !q;
    $('#bar').hidden = !q || seen;
    document.body.classList.toggle('has', q > 0);
    $('#count').textContent = items + ', ' + money(sum);
    $('#total').textContent = money(sum);
    $('#lines').replaceChildren(...[...order].map(([n, o]) => {
      const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b');
      a.textContent = o.q + ' × ' + n; b.textContent = money(o.q * o.p);
      li.append(a, b); return li;
    }));
    $('#live').textContent = q ? items + ' in your order, ' + money(sum) : 'Your order is empty';
  }
  let seen = false;
  boxes.forEach((box) => box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const n = box.dataset.n, up = b.classList.contains('plus');
    const q = (order.get(n)?.q || 0) + (up ? 1 : -1);
    if (q > 0) order.set(n, { q, p: +box.dataset.p }); else order.delete(n);
    draw(box); totals();
    (box.querySelector(up ? '.plus' : '.minus') || box.querySelector('.plus')).focus({ preventScroll: true });
  }));
  // The bar steps aside while the order itself is on screen.
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; $('#bar').hidden = !order.size || seen; }).observe($('#order'));

  $('#copy').addEventListener('click', async (e) => {
    const text = 'Order for Aroma, 204-415-4998\n' + [...order].map(([n, o]) => o.q + ' x ' + n).join('\n') + '\nBefore tax: ' + $('#total').textContent;
    let ok = true;
    try { await navigator.clipboard.writeText(text); } catch { ok = false; }
    e.target.textContent = ok ? 'Copied' : 'Could not copy';
    setTimeout(() => { e.target.textContent = 'Copy the list'; }, 2000);
  });

  $('#ask').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target), l = ['Hi Aroma,', '', 'I would like a price for catering.'];
    if (f.get('date')) l.push('Date: ' + new Date(f.get('date') + 'T12:00').toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }));
    if (f.get('people')) l.push('People: ' + f.get('people'));
    if (f.get('food').trim()) l.push('Food: ' + f.get('food').trim());
    l.push('', 'Thank you');
    location.href = 'mailto:aromawinnipeg@gmail.com?subject=' + encodeURIComponent('Catering request') + '&body=' + encodeURIComponent(l.join('\r\n'));
  });

  // Today's hours, by Winnipeg time.
  const name = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Winnipeg', weekday: 'long' }).format(new Date());
  const d = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].indexOf(name);
  const row = [...document.querySelectorAll('tr[data-d]')].find((r) => r.dataset.d.split(' ').includes(String(d)));
  if (row) {
    row.classList.add('now');
    $('#today').textContent = d === 1 ? 'Closed today, Monday' : 'Today, ' + name + ': ' + row.cells[1].textContent;
  }
})();
