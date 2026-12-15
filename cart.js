// Lace Walls "My List" cart. Customer builds a list,
// sends it to David, David prices every job personally.
(function () {
  var KEY = 'lacewalls-list-v2';
  function load() {
    try {
      var items = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(items)) return items.filter(function (i) {
        return i && i.id && i.name && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= 999;
      });
    } catch (e) {}
    return [];
  }
  function save(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
    updateNav(items);
  }
  function count(items) {
    return items.reduce(function (n, i) { return n + i.qty; }, 0);
  }
  function updateNav(items) {
    items = items || load();
    document.querySelectorAll('.list-link').forEach(function (a) {
      a.textContent = 'My List (' + count(items) + ')';
    });
  }
  function add(id, name, detail, qty) {
    qty = qty || 1;
    var items = load();
    var found = items.find(function (i) { return i.id === id; });
    if (found) found.qty = Math.min(999, found.qty + qty);
    else items.push({ id: id, name: name, detail: detail || '', qty: qty });
    save(items);
    return items;
  }
  // Set an item's quantity exactly (used by the kitchen builder sync).
  function setQty(id, name, detail, qty) {
    var items = load().filter(function (i) { return i.id !== id; });
    if (qty > 0) items.push({ id: id, name: name, detail: detail || '', qty: Math.min(999, qty) });
    save(items);
    return items;
  }
  function slug(s) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  window.LaceList = { load: load, save: save, add: add, setQty: setQty, count: count, updateNav: updateNav, KEY: KEY };

  document.addEventListener('DOMContentLoaded', function () {
    updateNav();
    document.querySelectorAll('[data-add]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.getAttribute('data-add');
        var detail = btn.getAttribute('data-detail') || '';
        add(slug(name + ' ' + detail), name, detail, 1);
        var old = btn.textContent;
        btn.textContent = 'Added ✓';
        btn.disabled = true;
        setTimeout(function () { btn.textContent = old; btn.disabled = false; }, 1400);
      });
    });
  });
})();
