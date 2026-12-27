const gallery = document.querySelector('.gallery');
const viewer = document.querySelector('dialog');

// click a screenshot to enlarge it
gallery.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  event.preventDefault();
  const large = viewer.querySelector('img');
  large.src = link.href;
  large.alt = link.querySelector('img').alt;
  viewer.showModal();
});

viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
