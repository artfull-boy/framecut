// === keyboard, paste and drop
document.addEventListener('keydown', e => {
  const t = e.target,
    typing = /INPUT|TEXTAREA|SELECT/.test(t.tagName) && !['range', 'checkbox', 'color'].includes(t.type),
    mod = e.metaKey || e.ctrlKey,
    k = e.key.toLowerCase();
  if (document.querySelector('dialog[open]') || busy) return;
  if (mod && k === 's') {
    e.preventDefault();
    saveNow().then(() => tell($('saved').textContent || 'Nothing to save yet'));
    return;
  }
  if (typing) return;
  if (mod && k === 'z') {
    e.preventDefault();
    e.shiftKey ? travel(redoS, hist) : travel(hist, redoS);
    return;
  }
  if (mod && k === 'y') {
    e.preventDefault();
    travel(redoS, hist);
    return;
  }
  if (mod && k === 'e' && V.length) {
    e.preventDefault();
    exportDialog();
    return;
  }
  if (view !== 'edit') return;
  if (brush === 'polygon') {
    if (e.key === 'Enter') finishPoly();
    if (e.key === 'Escape') mode('');
    if (e.key === 'Backspace') {
      poly.pop();
      outline();
    }
    return;
  }
  if (mod && k === 'd') {
    e.preventDefault();
    duplicate();
    return;
  }
  if (mod && k === 'a') {
    e.preventDefault();
    const g = layers().filter(l => !l.lock && !l.hide);
    if (g.length) {
      sel = g.at(-1).id;
      extras = g.slice(0, -1).map(l => l.id);
      ui();
    }
    return;
  }
  if ((e.key === 'Delete' || e.key === 'Backspace') && t.tagName !== 'BUTTON') {
    e.preventDefault();
    removeSel();
  } else if (e.key === 'Escape') {
    if (brush) return mode('');
    multi = false;
    choose(null);
  } else if (e.key.startsWith('Arrow') && t.type !== 'range') {
    const g = group();
    if (!g.length) return;
    e.preventDefault();
    const n = e.shiftKey ? 10 : 1,
      dx = (e.key === 'ArrowRight') - (e.key === 'ArrowLeft'),
      dy = (e.key === 'ArrowDown') - (e.key === 'ArrowUp');
    for (const l of g) {
      l.x += dx * n;
      l.y += dy * n;
    }
    touch();
    rememberSoon();
    draw();
  } else if (e.key === 'Enter' && selected()?.kind === 'text' && t.tagName !== 'BUTTON') {
    e.preventDefault();
    inlineEdit(selected());
  }
});
const freeSlot = () => (!P.shot ? 'shot' : !P.place ? 'place' : 'thing');
async function dropFile(f) {
  if (!f || busy) return;
  if (/\.(framecut|json)$/i.test(f.name)) return openProject(f);
  if (!/^(image|video)\//.test(f.type)) return tell('Drop a photo, a video or a Framecut project file.');
  if (view === 'edit') return addPhotoLayer(f);
  const id = await readPhoto(f);
  if (id) await fillSlot(freeSlot(), id);
}
document.addEventListener('paste', e => {
  const f = [...(e.clipboardData?.files || [])].find(f => f.type.startsWith('image/'));
  if (!f) return;
  e.preventDefault();
  dropFile(f);
});
addEventListener('dragover', e => {
  if (!dragLayer) e.preventDefault();
});
addEventListener('drop', e => {
  e.preventDefault();
  if (!dragLayer) dropFile(e.dataTransfer?.files[0]);
});
addEventListener('pagehide', () => {
  if (saveT) saveNow();
});

// === the website without internet
// Who made a thumbnail, or installed the app, gets the cutout engine, all emoji and all flags for later.
function keepOffline() {
  if (ABOUT.site) navigator.serviceWorker?.ready.then(r => r.active?.postMessage('keep')).catch(() => {});
}

// === start
(async () => {
  await Promise.all([
    ...FONTS.map(([f]) => document.fonts.load('100px ' + f, 'بA5')),
    document.fonts.load('600 14px Inter'),
    ...Object.keys(PICS)
      .filter(id => !PICS[id].later && !NEAR.some(n => n[1] === id))
      .map(shipped),
    loadWorld(),
  ]);
  try {
    await loadKit();
  } catch (e) {
    console.warn('kit', e);
  }
  useMine();
  let ok = false;
  if (!location.search.includes('fresh'))
    try {
      const id = localStorage.getItem('fc5-last'),
        d = id && (await savedWork(id));
      if (d) {
        await loadProject(d);
        ok = true;
      }
    } catch (e) {
      console.warn(e);
    }
  // The website hands over what was typed or picked there: #a=small line&b=big word&t=template&f=tall, #do=copy to copy a layout,
  // or #do=place with a background from the website, which waits in the storage of this browser
  const asked = new URLSearchParams(location.hash.slice(1));
  if (['a', 'b', 't', 'f'].some(k => asked.has(k)) || asked.get('do') === 'place') {
    history.replaceState(null, '', location.pathname + location.search);
    startNew();
    for (const k of ['a', 'b']) P[k] = (asked.get(k) || '').slice(0, 80);
    if (asked.get('f') === 'tall') P.fmt = 'tall';
    if (TEMPLATES.some(t => t.id === asked.get('t'))) {
      await readySample(asked.get('t'));
      if (startWith(asked.get('t'))) view = 'edit';
    }
    if (asked.get('do') === 'place')
      try {
        const shelf = await caches.open('framecut-handed'),
          r = await shelf.match('/app/handed');
        if (r) await fillSlot('place', await readPhoto(new File([await r.blob()], 'Background.jpg', { type: 'image/jpeg' })));
        await caches.delete('framecut-handed');
      } catch (e) {
        console.warn('background', e);
      }
    ok = true;
    remember();
    show();
  }
  if (!ok) {
    last = snap();
    show();
  }
  if (asked.get('do') === 'copy') {
    history.replaceState(null, '', location.pathname + location.search);
    view = 'start';
    show();
    copyDialog();
  }
  if (location.search.includes('dev'))
    window.F = { run: async s => new (Object.getPrototypeOf(async function () {}).constructor)('X', s)(X), X };
  document.body.dataset.ready = '1';
  setTimeout(() => emptyBin().catch(e => console.warn('tidy', e)), 4000);
  if (ABOUT.site) navigator.serviceWorker?.register('../sw.js').catch(() => {});
  if (matchMedia('(display-mode: standalone)').matches) keepOffline();
})();
const X = {
  get s() {
    return { P, V, cur, sel, extras, view, brush, hist, redoS };
  },
  set: o => {
    if ('sel' in o) sel = o.sel;
    if ('extras' in o) extras = o.extras;
    if ('view' in o) view = o.view;
    if ('cur' in o) cur = o.cur;
  },
  layer,
  shadeLayer,
  textIn,
  textLayer,
  fitText,
  layText,
  scaleOf,
  render,
  picture,
  ready,
  cover,
  PLAIN,
  LOOKS,
  pic,
  A,
  Cut,
  fromV3,
  mk,
  applyMask,
  placePerson,
  TEMPLATES,
  buildTemplate,
  readySample,
  PICS,
  MOODS,
  moodOn,
  setMood,
  talk,
  full,
  addPic,
  canvasFrom,
  facesOf,
  runChecks,
  bounds,
  rectOf,
  isStage,
  show,
  ui,
  choose,
  change,
  travel,
  saveNow,
  fillSlot,
  usePhoto,
  WORK,
  readPhoto,
  maskInfo,
  toBlob,
  wordsOn,
  titlesOn,
  emojiOn,
  readLayout,
  trimBars,
  copyDialog,
  DB,
  frameOf,
  arrowGeo,
  faceRects,
  frameNotes,
  bestFrames,
  exportNow,
  openProject,
  startWith,
  openProj: openProject,
  isEmoji,
  projectPics,
  stretchWord,
  apart,
  nextIdea,
  addIdeas,
  saveAsTemplate,
  useFont,
  KIT,
  get OWN_TPL() {
    return OWN_TPL;
  },
};
