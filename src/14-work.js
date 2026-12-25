// The page "My thumbnails": projects on the left, everything you made in the middle, one thumbnail with its earlier versions on the right.
const W = { folder: '', q: '', pick: '', list: [], folders: [], urls: [] };
const urlFor = blob => {
  const u = URL.createObjectURL(blob);
  W.urls.push(u);
  return u;
};
const clock = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const midnight = (t = Date.now()) => new Date(t).setHours(0, 0, 0, 0);
const daysAgo = t => Math.round((midnight() - midnight(t)) / DAY);
const dayName = t =>
  ['Today', 'Yesterday'][daysAgo(t)] ||
  new Date(t).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: new Date(t).getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
  });
const groupName = t =>
  daysAgo(t) < 2
    ? dayName(t)
    : daysAgo(t) < 7
      ? 'This week'
      : new Date(t).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const megabytes = n => (n > 1e9 ? (n / 1e9).toFixed(1) + ' GB' : Math.max(1, Math.round(n / 1e6)) + ' MB');
const shown = () => {
  const q = W.q.trim().toLowerCase();
  return W.list.filter(
    r =>
      (W.folder === 'deleted' ? r.deleted : !r.deleted && (!W.folder || r.folder === W.folder)) &&
      (!q || (r.name || '').toLowerCase().includes(q) || folderName(r.folder).toLowerCase().includes(q)),
  );
};
const folderName = id => W.folders.find(f => f.id === id)?.name || '';

function ask(title, label, value, button) {
  return new Promise(ok => {
    let answer = '';
    const i = h('input', { value: value || '', dir: 'auto', 'aria-label': label, maxlength: '80' }),
      d = dialog(
        title,
        h(
          'form',
          {
            class: 'stacked',
            onsubmit: e => {
              e.preventDefault();
              answer = i.value.trim();
              d.close();
            },
          },
          h('label', { class: 'fld' }, label, i),
          h('button', { class: 'primary', icon: 'check' }, button),
        ),
        { onclose: () => ok(answer) },
      );
    i.focus();
    i.select();
  });
}

async function workView() {
  try {
    await saveNow();
    [W.list, W.folders] = await Promise.all([DB.all('recent'), WORK.all('folders')]);
  } catch (e) {
    console.warn('work', e);
    W.list = [];
    W.folders = [];
    tell('This browser does not let Framecut keep your work, maybe because this is a private window. Use Save file.', 7000);
  }
  if (view !== 'work') return;
  W.list.sort((a, b) => b.updated - a.updated);
  W.folders.sort((a, b) => a.name.localeCompare(b.name));
  if (W.folder && W.folder !== 'deleted' && !folderName(W.folder)) W.folder = '';
  if (W.folder === 'deleted' && !W.list.some(r => r.deleted)) W.folder = '';
  const keep = $('work').querySelector('.board')?.scrollTop || 0;
  for (const u of W.urls.splice(0)) URL.revokeObjectURL(u);
  for (const r of W.list) r.url = r.thumb ? urlFor(r.thumb) : '';
  $('work').replaceChildren(
    h('aside', { id: 'folders' }),
    h('div', { class: 'board' }, h('nav', {}), h('div', { id: 'works' })),
    h('aside', { id: 'detail' }),
  );
  drawFolders();
  drawBar();
  drawWorks();
  $('work').querySelector('.board').scrollTop = keep;
}

// === left: projects, and where all this is kept
function drawFolders() {
  const alive = W.list.filter(r => !r.deleted),
    bin = W.list.length - alive.length,
    row = (id, name, ic, n) =>
      h(
        'button',
        {
          class: 'folder' + (W.folder === id ? ' active' : ''),
          'aria-pressed': String(W.folder === id),
          icon: ic,
          onclick: () => {
            W.folder = id;
            W.pick = '';
            drawFolders();
            drawBar();
            drawWorks();
          },
          ondragover: e => {
            if (!W.drag || id === 'deleted') return;
            e.preventDefault();
            e.currentTarget.classList.add('over');
          },
          ondragleave: e => e.currentTarget.classList.remove('over'),
          ondrop: e => {
            if (!W.drag) return;
            e.preventDefault();
            e.stopPropagation();
            moveTo(W.drag, id);
          },
        },
        h('span', { class: 'grow', dir: 'auto' }, name),
        h('small', {}, String(n)),
      );
  $('folders').replaceChildren(
    h(
      'section',
      { class: 'list' },
      h('h3', {}, 'History'),
      row('', 'All thumbnails', 'history', alive.length),
      h('h3', {}, 'Projects'),
      W.folders.map(f => row(f.id, f.name, 'folder', alive.filter(r => r.folder === f.id).length)),
      W.folders.length ? null : h('small', {}, 'A project keeps the thumbnails of one trip or one series together.'),
      cmd('New project', 'folder-plus', () => newFolder()),
      bin ? row('deleted', 'Deleted', 'trash-2', bin) : null,
    ),
    h(
      'section',
      {},
      h('h3', {}, 'Where it is saved'),
      h('small', { id: 'where' }, 'In this browser, on this computer. Nothing is uploaded.'),
      cmd('Save a backup', 'archive', saveBackup, '', 'One file with all your thumbnails, projects, photos, templates and fonts'),
      cmd('Open a backup', 'archive-restore', openFile, '', 'Adds the thumbnails in the file to the ones here'),
      h('small', { id: 'lastBackup' }, 'To work on another computer, save a backup here and open it there.'),
    ),
  );
  whereItIs();
}
// Browsers treat websites differently from files on your computer, so the note says what is true for this one.
async function whereItIs() {
  const s = navigator.storage,
    [use, sure] = await Promise.all([s?.estimate?.().catch(() => null), s?.persisted?.().catch(() => false)]),
    bytes = use?.usageDetails?.indexedDB ?? use?.usage,
    web = /^http/.test(location.protocol),
    safari = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent),
    at = +localStorage.getItem('fc6-backup');
  if (!$('where')) return;
  $('where').textContent = [
    'In this browser, on this computer. Nothing is uploaded.',
    bytes ? `It takes ${megabytes(bytes)}.` : '',
    web && safari && !sure
      ? 'Safari deletes the data of a website you have not opened for a week, so save a backup, or add Framecut to your Home Screen or Dock.'
      : sure
        ? 'It stays until you delete it or clear the data of this browser.'
        : 'Clearing the data of this browser deletes it, so save a backup now and then.',
  ]
    .filter(Boolean)
    .join(' ');
  if (at) $('lastBackup').textContent = `Last backup: ${dayName(at)}, ${clock(at)}.`;
}
async function newFolder(work) {
  const name = await ask('New project', 'Name', '', 'Create project');
  if (!name) return;
  const f = { id: newId('d'), name, made: Date.now() };
  await WORK.put('folders', f);
  if (work) await editNote(work, { folder: f.id });
  else W.folder = f.id;
  workView();
}
async function moveTo(id, folder) {
  const r = W.list.find(x => x.id === id);
  if (!r || (r.folder || '') === folder) return;
  await editNote(id, { folder });
  tell(folder ? `Moved to ${folderName(folder)}` : 'Taken out of its project');
  workView();
}

// === middle: the thumbnails, newest first
function drawBar() {
  const f = W.folders.find(x => x.id === W.folder);
  $('work')
    .querySelector('.board nav')
    .replaceChildren(
      ...[
        h('strong', { class: 'title', dir: 'auto' }, f ? f.name : W.folder ? 'Deleted' : 'All thumbnails'),
        f
          ? cmd('Rename', 'pencil', async () => {
              const name = await ask('Rename the project', 'Name', f.name, 'Rename');
              if (!name) return;
              await WORK.put('folders', { ...f, name });
              workView();
            })
          : null,
        f
          ? sureButton('Delete project', 'trash-2', 'Click again. The thumbnails stay', async () => {
              for (const r of W.list) if (r.folder === f.id) await editNote(r.id, { folder: '' });
              await WORK.del('folders', f.id);
              W.folder = '';
              workView();
            })
          : null,
        h('span', { class: 'grow' }),
        h('input', {
          type: 'search',
          value: W.q,
          placeholder: 'Search by name',
          'aria-label': 'Search your thumbnails',
          dir: 'auto',
          oninput: e => {
            W.q = e.target.value;
            drawWorks();
          },
        }),
        cmd('Open a file', 'folder-open', openFile, '', 'A thumbnail saved with Save file, also from V3 and V4'),
        W.folder === 'deleted'
          ? null
          : cmd(
              f ? 'New in this project' : 'New thumbnail',
              'plus',
              async () => {
                await saveNow();
                startNew(W.folder);
              },
              'primary',
            ),
      ].filter(Boolean),
    );
}
// Asks once more in the button itself.
function sureButton(label, ic, again, f, cls = '') {
  return cmd(
    label,
    ic,
    e => {
      const b = e.currentTarget;
      if (b.dataset.sure) return f();
      b.dataset.sure = 1;
      b.lastChild.textContent = again;
      setTimeout(() => {
        delete b.dataset.sure;
        b.lastChild.textContent = label;
      }, 4000);
    },
    cls,
  );
}
function drawWorks() {
  const list = shown(),
    groups = Map.groupBy ? Map.groupBy(list, r => groupName(r.updated)) : byGroup(list);
  if (!list.some(r => r.id === W.pick)) W.pick = (list.find(r => r.id === P.id) || list[0])?.id || '';
  $('works').replaceChildren(
    ...(list.length
      ? [...groups].flatMap(([name, rs]) => [h('h4', {}, name), h('div', { class: 'works' }, rs.map(workCard))])
      : [
          h(
            'div',
            { class: 'nothing' },
            h('strong', {}, W.q ? 'No thumbnail has that name' : W.folder ? 'This project is empty' : 'Nothing here yet'),
            h(
              'small',
              {},
              W.q
                ? 'Try another word, or look in All thumbnails.'
                : W.folder
                  ? 'Start a new thumbnail here, or drag one from All thumbnails onto the project.'
                  : 'Every thumbnail you make is saved here by itself, with its earlier versions.',
            ),
          ),
        ]),
  );
  drawDetail();
}
const byGroup = list => {
  const m = new Map();
  for (const r of list) {
    const k = groupName(r.updated);
    m.set(k, [...(m.get(k) || []), r]);
  }
  return m;
};
function workCard(r) {
  const where = !W.folder && folderName(r.folder);
  return h(
    'figure',
    { class: 'work' + (r.id === W.pick ? ' on' : ''), 'data-id': r.id },
    h(
      'button',
      {
        class: 'card',
        draggable: 'true',
        title: r.deleted ? 'Deleted. Put it back to open it' : 'Open',
        'aria-label': `Open ${r.name}`,
        onclick: () => (r.deleted ? pickWork(r.id) : openWork(r.id)),
        ondragstart: e => {
          W.drag = r.id;
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', r.name);
        },
        ondragend: () => (W.drag = ''),
      },
      r.url ? h('img', { src: r.url, alt: '', draggable: 'false' }) : null,
      r.count > 1 ? h('em', {}, count(r.count, 'version')) : null,
    ),
    h('button', { class: 'pick', onclick: () => pickWork(r.id, true) }, 'Details'),
    h(
      'figcaption',
      {},
      h('strong', { dir: 'auto' }, r.name),
      h(
        'small',
        {},
        `${daysAgo(r.updated) < 2 ? '' : dayName(r.updated) + ', '}${clock(r.updated)}`,
        r.exported ? h('b', {}, 'Exported') : null,
        where ? h('span', { dir: 'auto' }, where) : null,
      ),
    ),
  );
}
const narrow = () => matchMedia('(max-width: 900px)').matches;
function pickWork(id, open) {
  W.pick = id;
  for (const f of $('works').querySelectorAll('.work')) f.classList.toggle('on', f.dataset.id === id);
  drawDetail();
  if (open && narrow()) $('detail').scrollIntoView({ block: 'start' });
}

// === right: one thumbnail
async function drawDetail() {
  const box = $('detail'),
    r = W.list.find(x => x.id === W.pick);
  if (!r) return box.replaceChildren();
  const away = r.deleted ? Math.max(1, 30 - daysAgo(r.deleted)) : 0,
    name = h('input', { value: r.name, dir: 'auto', 'aria-label': 'Name', onchange: e => renameWork(r, e.target.value.trim()) }),
    project = h(
      'select',
      { 'aria-label': 'Project', onchange: e => (e.target.value === '+' ? newFolder(r.id) : moveTo(r.id, e.target.value)) },
      h('option', { value: '' }, 'None'),
      W.folders.map(f => h('option', { value: f.id, selected: f.id === r.folder }, f.name)),
      h('option', { value: '+' }, 'New project…'),
    ),
    versions = h('section', { class: 'moments' });
  box.replaceChildren(
    h(
      'section',
      {},
      h('img', { class: 'shot', src: r.url, alt: '' }),
      r.deleted
        ? h('strong', { dir: 'auto' }, r.name)
        : [h('label', { class: 'fld' }, 'Name', name), h('label', { class: 'fld' }, 'Project', project)],
      h(
        'small',
        {},
        [
          r.made ? `Made ${dayName(r.made).toLowerCase()}, ${clock(r.made)}.` : '',
          `Last change ${dayName(r.updated).toLowerCase()}, ${clock(r.updated)}.`,
          r.exported ? `Exported ${dayName(r.exported).toLowerCase()}, ${clock(r.exported)}.` : '',
          r.deleted ? `It is deleted for good in ${count(away, 'day')}.` : '',
        ]
          .filter(Boolean)
          .join(' '),
      ),
      r.deleted
        ? [
            cmd('Put it back', 'undo-2', () => editNote(r.id, { deleted: 0 }).then(workView), 'primary'),
            sureButton('Delete for good', 'trash-2', 'Click again to delete it', () => destroyWork(r.id).then(workView)),
          ]
        : [
            cmd('Edit', 'pencil', () => openWork(r.id), 'primary'),
            h(
              'div',
              { class: 'pair' },
              cmd(
                'Next episode',
                'plus',
                () => openWork(r.id, nextEpisode),
                '',
                'A copy with the next number, in the same project',
              ),
              cmd('Duplicate', 'copy', () => copyWork(r)),
              cmd('Save file', 'save', async () => saveFile(await savedWork(r.id)), '', 'An editable file with its photos'),
              cmd('Delete', 'trash-2', () => binWork(r), '', 'It waits in Deleted for 30 days'),
            ),
          ],
    ),
    versions,
  );
  if (r.deleted) return;
  const list = await momentsOf(r.id).catch(() => []);
  if (W.pick !== r.id) return;
  versions.replaceChildren(
    h('h3', {}, 'Earlier versions'),
    h(
      'small',
      {},
      list.length
        ? 'Click one to go back to it. What you have now is kept here too.'
        : 'While you work, Framecut keeps a version every ten minutes and one for every export.',
    ),
    ...list.map(m =>
      h(
        'button',
        { class: 'moment', title: 'Go back to this version', onclick: () => openMoment(r.id, m) },
        h('img', { src: urlFor(m.thumb), alt: '' }),
        h(
          'span',
          {},
          h('strong', {}, `${dayName(m.at)}, ${clock(m.at)}`),
          h(
            'small',
            {},
            m.why === 'export' ? `Exported as ${m.note}` : m.why === 'kept' ? 'Kept by you' : 'Saved while you worked',
          ),
        ),
      ),
    ),
    ...(r.id === P.id && V.length
      ? [
          cmd('Keep a version now', 'bookmark', async () => {
            await keepNow('kept');
            tell('This version is kept');
            workView();
          }),
        ]
      : []),
  );
}

// === what the buttons do
async function openWork(id, then) {
  setBusy('Opening…', 'From the storage of this browser.');
  let ok = false;
  try {
    await saveNow();
    if (id === P.id) view = V.length ? 'edit' : 'start';
    else {
      const d = await savedWork(id);
      if (!d) throw Error('gone');
      await loadProject(d);
      localStorage.setItem('fc5-last', id);
    }
    ok = true;
  } catch (e) {
    console.error(e);
    tell('This thumbnail could not be opened.', 5000);
  }
  setBusy('');
  if (ok) then ? then() : show();
}
async function openMoment(id, m) {
  setBusy('Opening…', 'From the storage of this browser.');
  try {
    await saveNow();
    if (id !== P.id) await loadProject(await savedWork(id));
    await keepNow('auto');
    const before = snap(),
      name = P.name,
      d = await savedWork(id, m);
    await loadProject({ ...d, P: { ...d.P, id, name }, saved: false });
    hist = [before];
    for (const p of (await savedWork(id)).pics) await unpackPic(p); // so that Undo has its photos
    savedAs = '';
    saveSoon();
    tell(`This is the version of ${dayName(m.at).toLowerCase()}, ${clock(m.at)}. Undo brings the newer one back.`, 6000);
  } catch (e) {
    console.error(e);
    tell('This version could not be opened.', 5000);
  }
  setBusy('');
  show();
}
async function renameWork(r, name) {
  if (!name || name === r.name) return workView();
  if (r.id === P.id) {
    P.name = name;
    remember();
    show();
    return;
  }
  await queue(async () => {
    const d = await DB.get('projects', r.id);
    await DB.put('projects', { ...d, P: { ...d.P, name } });
  });
  await editNote(r.id, { name });
  workView();
}
async function copyWork(r) {
  const id = newId('v'),
    name = r.name + ' copy';
  await saveNow();
  await queue(async () => {
    const d = await DB.get('projects', r.id),
      now = Date.now();
    await DB.put('projects', { ...d, id, P: { ...d.P, id, name } });
    await DB.put('recent', { ...(await DB.get('recent', r.id)), id, name, made: now, updated: now, kept: now, exported: 0 });
  });
  W.pick = id;
  tell('Copied. The copy is the newest one.');
  workView();
}
async function binWork(r) {
  await saveNow();
  await editNote(r.id, { deleted: Date.now() });
  if (r.id === P.id) {
    localStorage.removeItem('fc5-last');
    startNew();
    view = 'work';
    show();
  } else workView();
  tell('Moved to Deleted. It stays there for 30 days.', 4500);
}
async function saveBackup() {
  setBusy('Packing your backup', 'All your thumbnails, projects, photos, templates and fonts.');
  try {
    await saveNow();
    const day = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
      b = await packBackup();
    download(b, `Framecut backup ${day}.framecut`);
    localStorage.setItem('fc6-backup', Date.now());
    tell(`Backup saved, ${megabytes(b.size)}. Keep it somewhere safe.`, 5000);
  } catch (e) {
    console.error(e);
    tell('The backup could not be made: ' + e.message, 6000);
  }
  setBusy('');
  if (view === 'work') whereItIs();
}
async function openBackup(f) {
  setBusy('Opening your backup');
  let ok = false;
  try {
    const n = await unpackBackup(f),
      open = await DB.get('recent', P.id);
    if (n.newer && open && V.length) await loadProject(await savedWork(P.id));
    W.folder = W.q = '';
    view = 'work';
    ok = true;
    tell(
      [
        n.added ? `${count(n.added, 'thumbnail')} added.` : '',
        n.newer ? `${count(n.newer, 'thumbnail')} replaced by a newer copy.` : '',
        n.same ? `${count(n.same, 'thumbnail')} already here.` : '',
      ]
        .filter(Boolean)
        .join(' ') || 'This backup holds no thumbnails.',
      7000,
    );
  } catch (e) {
    console.error(e);
    tell('This backup could not be opened.', 5000);
  }
  setBusy('');
  if (ok) show();
  return ok;
}
