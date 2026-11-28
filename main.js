const payloadButtons = [...document.querySelectorAll('[data-payload]')];
const motionLabels = { longitudinal: 'Longitudinal translation', lateral: 'Lateral translation', yaw: 'Yaw rotation', tilt: 'Object tilting' };

for (const button of payloadButtons) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const payload = button.dataset.payload;
    for (const choice of payloadButtons) choice.setAttribute('aria-pressed', String(choice === button));
    for (const video of document.querySelectorAll('video[data-motion]')) {
      video.pause();
      const motion = video.dataset.motion;
      const path = `assets/${motion}-${payload}kg-cropped`;
      video.poster = `${path}.webp`;
      video.parentElement.style.aspectRatio = video.getAttribute(`data-aspect-${payload}`);
      video.querySelector('source').src = `${path}.mp4`;
      video.setAttribute('aria-label', `${motionLabels[motion]} with a ${payload} kg payload`);
      video.load();
    }
    document.getElementById('payload-status').textContent = `Showing ${payload} kg demonstrations`;
  });
}

// Let visitors focus on one experiment at a time.
const videos = [...document.querySelectorAll('video')];
for (const video of videos) {
  video.addEventListener('play', () => {
    for (const other of videos) if (other !== video) other.pause();
  });
}

// Track the current section, including jumps and responsive layout changes.
const navLinks = [...document.querySelectorAll('.site-nav nav a')];
const pageSections = [...document.querySelectorAll('main > section')];
let navUpdatePending = false;
function updateNavigation() {
  let current = '';
  for (const section of pageSections) {
    if (section.getBoundingClientRect().top <= 120) current = section.dataset.navSection || section.id;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = 'method';
  for (const link of navLinks) {
    const active = link.hash === `#${current}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  navUpdatePending = false;
}
function scheduleNavigationUpdate() {
  if (!navUpdatePending) {
    navUpdatePending = true;
    requestAnimationFrame(updateNavigation);
  }
}
window.addEventListener('scroll', scheduleNavigationUpdate, { passive: true });
window.addEventListener('resize', scheduleNavigationUpdate);
updateNavigation();
