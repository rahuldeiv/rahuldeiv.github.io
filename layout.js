const folder = document.querySelector('button');
const files = document.querySelector('#files');
const links = [...files.querySelectorAll('a')];
const pages = [...document.querySelectorAll('section')];
const frame = document.querySelector('main');
const paper = document.querySelector('.paper');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let transition;
let folderOpened = false;
let hint;

window.addEventListener('load', () => {
  setTimeout(() => {
    if (folderOpened || reducedMotion.matches || folder.matches(':hover')) return;
    hint = folder.querySelector('svg').animate([
      { transform: 'none' },
      { transform: 'translateY(-5%) rotate(-6deg)' },
      { transform: 'translateY(-4%) rotate(5deg)' },
      { transform: 'translateY(-2%) rotate(-3deg)' },
      { transform: 'rotate(2deg)' },
      { transform: 'none' },
    ], { duration: 750, easing: 'ease-in-out' });
  }, 5000);
});

function toggleFiles(open) {
  if (open) {
    folderOpened = true;
    hint?.cancel();
  }
  folder.setAttribute('aria-expanded', String(open));
  files.hidden = !open;
}

folder.addEventListener('click', () => toggleFiles(files.hidden));
document.addEventListener('click', event => {
  if (!event.target.closest('nav')) toggleFiles(false);
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  toggleFiles(false);
  folder.focus({ preventScroll: true });
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  showPage();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !files.hidden) {
    toggleFiles(false);
    folder.focus();
  }
});

async function showPage(animate = true) {
  const page = pages.find(item => '#' + item.id === location.hash) || pages[0];
  transition?.cancel();
  if (!page.hidden && animate) return;

  // Move the window's center to the folder, even when the desktop is stacked.
  const box = frame.getBoundingClientRect();
  const icon = folder.querySelector('svg').getBoundingClientRect();
  const x = icon.left + icon.width / 2 - box.left - box.width / 2;
  const y = icon.top + icon.height * .65 - box.top - box.height / 2;
  const open = { transform: 'none', opacity: 1 };
  const filed = { transform: `translate(${x}px, ${y}px) scale(.05)`, opacity: 0 };
  const motion = animate && !reducedMotion.matches;

  if (motion) {
    transition = frame.animate([open, filed], { duration: 360, easing: 'ease-in', fill: 'forwards' });
    // Another selection can cancel the outgoing animation.
    if (!await transition.finished.catch(() => null)) return;
    transition.cancel();
  }

  for (const item of pages) item.hidden = item !== page;
  for (const link of links) {
    if (link.hash === '#' + page.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  paper.scrollTop = 0;
  document.title = (page.querySelector('h2')?.textContent || 'Home') + ' — Rahul Deivasigamani';
  if (motion) transition = frame.animate([filed, open], { duration: 430, easing: 'ease-out' });
}

window.addEventListener('popstate', () => showPage());
showPage(false);
