const field = id => document.getElementById(id);
const finish = field('finish'), family = field('family'), model = field('model');
const names = Object.fromEntries([...finish.options].map(o => [o.value, o.text]));
const bySku = new Map(cabinets.map(c => [c.sku, c]));
const key = 'lacewalls-kitchen-list-v1';
let lines = [];
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved) {
    lines = saved.lines.filter(l => bySku.get(l.sku)?.styles.includes(l.code) && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= 999);
    field('notes').value = saved.notes || '';
  }
} catch {}
function save() {
  try { localStorage.setItem(key, JSON.stringify({lines, notes:field('notes').value})); } catch {}
}
function renderModels() {
  const matches = cabinets.filter(c => c.styles.includes(finish.value) && c.group === family.value);
  model.replaceChildren(...matches.map(c => new Option(c.sku + ' · ' + c.size, c.sku)));
}
function renderFamilies() {
  const groups = new Set(cabinets.filter(c => c.styles.includes(finish.value)).map(c => c.group));
  family.replaceChildren(...[...groups].map(g => new Option(g,g)));
  field('sample').src = 'images/doors/' + finish.value + '.webp';
  field('sample').alt = names[finish.value] + ' door sample';
  renderModels();
}
function describe(l) {
  const c = bySku.get(l.sku);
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
  field('actions').hidden = lines.length === 0;
}
finish.onchange = renderFamilies;
family.onchange = renderModels;
field('notes').oninput = save;
field('picker').onsubmit = e => {
  e.preventDefault();
  const qty = field('qty').valueAsNumber;
  const existing = lines.find(l => l.sku === model.value && l.code === finish.value);
  if (existing && existing.qty + qty > 999) { field('status').textContent = 'Maximum quantity per model and finish is 999.'; return; }
  if (existing) existing.qty += qty;
  else lines.push({sku:model.value,code:finish.value,qty});
  save(); draw(); field('status').textContent = model.value + ' added to your list.';
};
function listText() {
  return ['Lace Walls by David | Cabinet quote request','Dimensions in inches: width × height × depth','',...lines.map(describe),'',field('notes').value].join('\n');
}
field('email').onclick = () => {
  const url = 'mailto:Lacewallsbydavid@gmail.com?subject=Kitchen%20cabinet%20quote%20request&body=' + encodeURIComponent(listText());
  if (url.length > 1900) {
    field('download').click();
    field('status').textContent = 'Attach the downloaded cabinet list to the email draft.';
    location.href = 'mailto:Lacewallsbydavid@gmail.com?subject=Kitchen%20cabinet%20quote%20request&body=Please%20quote%20the%20attached%20cabinet%20list.';
  } else location.href = url;
};
field('download').onclick = () => {
  const url = URL.createObjectURL(new Blob([listText()],{type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a'); link.href = url; link.download = 'kitchen-cabinet-list.txt'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
renderFamilies(); draw();
