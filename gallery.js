const viewer = document.querySelector('.photo-viewer');
const entries = [...document.querySelectorAll('.shower-gallery figure')];
let current = 0;

function showPhoto(index) {
  current = (index + entries.length) % entries.length;
  const figure = entries[current];
  const original = figure.querySelector('img');
  const enlarged = viewer.querySelector('img');
  enlarged.src = original.src;
  enlarged.alt = original.alt;
  viewer.querySelector('p').textContent = figure.querySelector('figcaption').textContent;
  viewer.querySelector('.album-source').href = figure.querySelector('a').href;
}

if (typeof viewer.showModal === 'function') {
  entries.forEach((figure, index) => {
    const link = figure.querySelector('a');
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-label', 'Enlarge photo: ' + link.querySelector('img').alt);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showPhoto(index);
      viewer.showModal();
    });
  });
  viewer.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => showPhoto(current + Number(button.dataset.step)));
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') showPhoto(current + 1);
    if (event.key === 'ArrowLeft') showPhoto(current - 1);
  });
}
