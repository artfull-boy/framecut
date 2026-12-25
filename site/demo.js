// The small script of the website: words on a thumbnail while you type, and the way into the editor.
const $$ = s => [...document.querySelectorAll(s)],
  small = document.querySelector('[name=a]'),
  big = document.querySelector('[name=b]');
// Long words get smaller until they fit beside the person
function fit(el) {
  el.style.fontSize = '';
  const room = el.parentNode.clientWidth,
    need = el.offsetWidth;
  if (need > room) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * room) / need + 'px';
}
const fitAll = () => $$('.words span').forEach(fit);
function write() {
  for (const [k, field] of [
    ['a', small],
    ['b', big],
  ])
    if (field) for (const el of $$('.words .' + k)) el.textContent = field.value;
  fitAll();
}
if (big) {
  for (const f of [small, big]) f.addEventListener('input', write);
  document.fonts.ready.then(write);
  addEventListener('resize', fitAll);
  big.form.addEventListener('submit', e => {
    e.preventDefault();
    location.href = '/app/#' + new URLSearchParams({ a: small.value.trim(), b: big.value.trim() });
  });
}
const pull = document.querySelector('.pull'),
  slide = document.querySelector('.stretch input');
if (pull) {
  const at = pull.dataset.at.split('|'),
    draw = () => (pull.textContent = at.join('ـ'.repeat(slide.value)));
  slide.addEventListener('input', draw);
  draw();
}
// Somebody who already works here gets a button that says so
try {
  if (localStorage.getItem('fc5-last')) for (const el of $$('[data-on]')) el.textContent = el.dataset.on;
} catch {
  // storage is closed, so there is nothing to continue
}
