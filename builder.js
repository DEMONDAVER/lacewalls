const field = id => document.getElementById(id);
const family = field('family'), model = field('model');
const doorChoices = [...document.querySelectorAll('input[name="finish"]')];
const selectedFinish = () => doorChoices.find(door => door.checked).value;
const names = Object.fromEntries(doorChoices.map(door => [door.value, door.dataset.name]));
const byFinish = new Map(doorChoices.map(({value}) => [
  value, new Map(cabinets.filter(c => c.styles.includes(value)).map(c => [c.sku, c]))
]));
const catalogFor = code => byFinish.get(code);
const key = 'lacewalls-kitchen-list-v1';
let lines = [];
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved) {
    lines = saved.lines.filter(l => catalogFor(l.code)?.has(l.sku) && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= 999);
    field('notes').value = saved.notes || '';
  }
} catch {}
function save() {
  try { localStorage.setItem(key, JSON.stringify({lines, notes:field('notes').value})); } catch {}
  syncList();
}
function syncList() {
  if (!window.LaceList) return;
  const wanted = new Set(lines.map(l => 'cabinet-' + l.code + '-' + l.sku));
  for (const item of window.LaceList.load()) {
    if (item.id.startsWith('cabinet-') && !wanted.has(item.id)) window.LaceList.setQty(item.id, item.name, item.detail, 0);
  }
  for (const l of lines) {
    const c = catalogFor(l.code).get(l.sku);
    window.LaceList.setQty('cabinet-' + l.code + '-' + l.sku,
      names[l.code] + ' cabinet ' + c.sku, c.group + ', ' + c.size + ' in.', l.qty);
  }
}
function renderModels() {
  const matches = [...catalogFor(selectedFinish()).values()].filter(c => c.category === family.value);
  model.replaceChildren(...matches.map(c => new Option(c.sku + ' · ' + c.size + ' · ' + c.group, c.sku)));
}
function renderFamilies() {
  const groups = new Set([...catalogFor(selectedFinish()).values()].map(c => c.category));
  family.replaceChildren(...[...groups].map(g => new Option(g, g)));
  renderModels();
}
function describe(l) {
  const c = catalogFor(l.code).get(l.sku);
  return l.qty + ' × ' + names[l.code] + ' (' + l.code + ') | ' + c.sku + ' | ' + c.group + ' | ' + c.size + ' in.';
}
function draw() {
  const box = field('lines');
  box.replaceChildren();
  if (!lines.length) box.textContent = 'Your selected cabinets will appear here.';
  for (const item of lines) {
    const row = document.createElement('div');
    row.className = 'plan-line';
    const description = document.createElement('p');
    description.textContent = describe(item);
    const count = document.createElement('input');
    count.type = 'number'; count.min = '1'; count.max = '999'; count.required = true; count.value = item.qty;
    count.setAttribute('aria-label','Quantity for ' + names[item.code] + ' ' + item.sku);
    count.onchange = () => {
      if (count.checkValidity()) { item.qty = count.valueAsNumber; description.textContent = describe(item); save(); }
      else { count.reportValidity(); count.value = item.qty; }
    };
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.onclick = () => { lines = lines.filter(l => l !== item); save(); draw(); field('status').textContent = 'Cabinet removed.'; };
    row.append(description,count,remove); box.append(row);
  }
  for (const id of ['email', 'text', 'download']) field(id).disabled = lines.length === 0;
}
for (const door of doorChoices) door.addEventListener('change', renderFamilies);
family.onchange = renderModels;
field('notes').oninput = save;
field('picker').onsubmit = e => {
  e.preventDefault();
  const qty = field('qty').valueAsNumber;
  const code = selectedFinish();
  const existing = lines.find(l => l.sku === model.value && l.code === code);
  if (existing && existing.qty + qty > 999) { field('status').textContent = 'Maximum quantity per model and finish is 999.'; return; }
  if (existing) existing.qty += qty;
  else lines.push({sku:model.value,code,qty});
  save(); draw(); field('status').textContent = model.value + ' added to your list.';
};
function listText() {
  return ['Lace Walls by David | Cabinet quote request','Catalog dimensions in inches (width × height × depth where available)','',...lines.map(describe),'',field('notes').value].join('\n');
}
field('email').onclick = () => {
  const url = 'mailto:lacewallsbydavid@gmail.com?subject=Kitchen%20cabinet%20quote%20request&body=' + encodeURIComponent(listText());
  if (url.length > 1900) {
    field('download').click();
    field('status').textContent = 'Attach the downloaded cabinet list to the email draft.';
    location.href = 'mailto:lacewallsbydavid@gmail.com?subject=Kitchen%20cabinet%20quote%20request&body=Please%20quote%20the%20attached%20cabinet%20list.';
  } else location.href = url;
};
field('text').onclick = () => {
  const body = encodeURIComponent(listText());
  const separator = /iPad|iPhone|iPod/.test(navigator.userAgent) ? '&' : '?';
  if (body.length > 1500) {
    field('download').click();
    field('status').textContent = 'Attach the downloaded cabinet list to your text.';
    location.href = 'sms:+19546510842' + separator + 'body=Please%20quote%20the%20attached%20cabinet%20list.';
  } else {
    location.href = 'sms:+19546510842' + separator + 'body=' + body;
  }
};
field('download').onclick = () => {
  const url = URL.createObjectURL(new Blob([listText()],{type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a'); link.href = url; link.download = 'kitchen-cabinet-list.txt'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
renderFamilies(); draw();
