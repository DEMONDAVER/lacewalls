(function () {
  var box = document.getElementById('list-items');
  var status = document.getElementById('list-status');
  function items() { return window.LaceList.load(); }
  function render() {
    var list = items();
    box.replaceChildren();
    if (!list.length) {
      box.innerHTML = '<p>Your list is empty. Browse <a href="cabinets.html">Cabinets</a>, <a href="shower-doors.html">Shower Doors</a>, <a href="flooring.html">Flooring</a>, and <a href="products.html">Products</a>, and tap "Add to my list" on anything you like.</p>';
    }
    list.forEach(function (item) {
      var row = document.createElement('div');
      row.className = 'plan-line list-line';
      var desc = document.createElement('p');
      desc.textContent = item.name + (item.detail ? ' | ' + item.detail : '');
      var qty = document.createElement('input');
      qty.type = 'number'; qty.min = '1'; qty.max = '999'; qty.value = item.qty;
      qty.setAttribute('aria-label', 'Quantity for ' + item.name);
      qty.onchange = function () {
        if (qty.checkValidity()) {
          var l = items();
          var it = l.find(function (i) { return i.id === item.id; });
          if (it) it.qty = qty.valueAsNumber;
          window.LaceList.save(l);
        } else { qty.reportValidity(); qty.value = item.qty; }
      };
      var remove = document.createElement('button');
      remove.type = 'button'; remove.textContent = 'Remove';
      remove.onclick = function () {
        window.LaceList.save(items().filter(function (i) { return i.id !== item.id; }));
        render(); status.textContent = item.name + ' removed.';
      };
      row.append(desc, qty, remove);
      box.append(row);
    });
    document.getElementById('send-list').disabled = !list.length;
  }
  function listText() {
    var name = document.getElementById('cust-name').value.trim();
    var phone = document.getElementById('cust-phone').value.trim();
    var email = document.getElementById('cust-email').value.trim();
    var notes = document.getElementById('cust-notes').value.trim();
    var lines = ['Lace Walls by David | Pricing request', ''];
    items().forEach(function (i) {
      lines.push(i.qty + ' x ' + i.name + (i.detail ? ' | ' + i.detail : ''));
    });
    lines.push('', 'Name: ' + name, 'Phone: ' + phone, 'Email: ' + email, '', 'Notes: ' + notes);
    return lines.join('\n');
  }
  document.getElementById('list-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!items().length) { status.textContent = 'Add something to your list first.'; return; }
    var body = encodeURIComponent(listText());
    var url = 'mailto:lacewallsbydavid@gmail.com?subject=' +
      encodeURIComponent('Pricing request from lacewalls.com') + '&body=' + body;
    if (url.length > 1900) {
      status.textContent = 'Your list is long. Use "Copy list" and paste it into an email to lacewallsbydavid@gmail.com.';
      return;
    }
    location.href = url;
  });
  document.getElementById('copy-list').onclick = function () {
    var text = listText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        status.textContent = 'List copied. Paste it into an email or text to David.';
      }, function () { status.textContent = text; });
    } else status.textContent = text;
  };
  document.getElementById('print-list').onclick = function () { window.print(); };
  document.getElementById('clear-list').onclick = function () {
    window.LaceList.save([]); render(); status.textContent = 'List cleared.';
  };
  render();
})();
