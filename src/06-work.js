// Everything you made: earlier versions of every thumbnail, projects to group them, and the backup file.
// "files" holds each photo, cutout and font once, however many thumbnails and versions use it.
const WORK = database('framecut-work', ['files', 'moments', 'folders']);
const DAY = 86400000;
const newId = p => p + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
let newIn = ''; // the project a new thumbnail goes into

// Puts files that are not stored yet into the storage, and returns short notes that point to them.
async function keepFiles(ids, fonts) {
  const have = new Set(await WORK.keys('files')),
    notes = [];
  for (const id of ids) {
    const a = pic(id);
    if (!a) continue;
    if (!a.shipped && !have.has(id)) await WORK.put('files', { ...(await packPic(id)), at: Date.now() });
    notes.push(a.shipped ? { id, shipped: true, mask: a.mask } : { id, mask: a.mask });
  }
  for (const id of fonts) if (!have.has(id)) await WORK.put('files', { ...MY_FONTS.get(id), at: Date.now() });
  return notes;
}
const smallPicture = d => toBlob(picture(d, d.w > d.h ? 640 : 360), 'image/jpeg', 0.86);

// Only one tab at a time may save or tidy up.
const alone = f => (navigator.locks ? navigator.locks.request('framecut', f) : f());
// Changes to the list wait for a save that is still running.
const queue = f => {
  const job = saveJob.then(() => alone(f));
  saveJob = job.catch(() => {});
  return job;
};
const editNote = (id, o) =>
  queue(async () => {
    const r = await DB.get('recent', id);
    if (r) await DB.put('recent', { ...r, ...o });
  });

// Saves a thumbnail. What was there before is kept as an earlier version, at most once every ten minutes.
async function keepWork(state, folder) {
  const { P, V, cur } = state,
    id = P.id,
    now = Date.now(),
    [old, note] = await Promise.all([DB.get('projects', id), DB.get('recent', id)]),
    pics = await keepFiles(picsOf(state), fontsIn(V)),
    d = (V[cur] || V[0])?.doc,
    thumb = d ? await smallPicture(d) : await toBlob(emptyPicture(), 'image/jpeg', 0.86);
  let kept = note?.kept ?? 0;
  if (!note) kept = now;
  else if (old?.V.length && now - kept > 600000) {
    await keepMoment(old, note.thumb, note.updated, 'auto');
    kept = now;
  }
  await DB.put('projects', { id, P, V, cur, pics, fonts: fontsIn(V) });
  await DB.put('recent', {
    folder,
    made: now,
    ...note,
    id,
    name: P.name,
    fmt: P.fmt,
    count: V.length,
    updated: now,
    kept,
    thumb,
  });
  navigator.storage?.persist?.().catch(() => {}); // asks the browser not to clean this up by itself
}
function emptyPicture() {
  const c = mk(640, 360),
    g = c.getContext('2d');
  g.fillStyle = '#24252a';
  g.fillRect(0, 0, 640, 360);
  const id = P.shot || P.me || P.place || P.thing;
  if (id) drawThumb(g, id, '', 640, 360);
  return c;
}
// Gives a saved thumbnail its photos and fonts back.
async function savedWork(id, d) {
  d ||= await DB.get('projects', id);
  if (!d) return null;
  const file = async x => (x.blob || x.data || x.shipped ? x : { ...(await WORK.get('files', x.id)), ...x });
  return {
    ...d,
    saved: true,
    pics: (await Promise.all((d.pics || []).map(file))).filter(p => p.blob || p.data || p.shipped),
    fonts: (await Promise.all((d.fonts || []).map(f => (typeof f === 'string' ? WORK.get('files', f) : f)))).filter(Boolean),
  };
}

// === earlier versions
const within = id => IDBKeyRange.bound(id + '|', id + '|~');
const momentsOf = async id => (await WORK.all('moments', within(id))).sort((a, b) => b.at - a.at);
const sameWork = (a, b) => JSON.stringify([a.V, a.P.a, a.P.b]) === JSON.stringify([b.V, b.P.a, b.P.b]);
async function keepMoment(d, thumb, at, why, note = '') {
  const id = d.P.id,
    list = await momentsOf(id);
  if (list[0] && sameWork(list[0], d)) {
    if (why === 'auto') return;
    await WORK.del('moments', list[0].id); // the same design again, now with a better reason to keep it
  }
  const pics = [];
  for (const { blob, ...p } of d.pics) {
    // thumbnails saved by Framecut 5 and 6 still carry their photos with them
    if (blob && !(await WORK.keys('files', p.id)).length) await WORK.put('files', { ...p, blob, at: Date.now() });
    pics.push({ id: p.id, mask: p.mask, shipped: p.shipped });
  }
  const fonts = [];
  for (const f of d.fonts || []) {
    if (f.data && !(await WORK.keys('files', f.id)).length) await WORK.put('files', { ...f, at: Date.now() });
    fonts.push(f.id || f);
  }
  await WORK.put('moments', { id: `${id}|${at}`, at, why, note, P: d.P, V: d.V, cur: d.cur, pics, fonts, thumb });
  const auto = list.filter(m => m.why === 'auto'),
    rest = list.filter(m => m.why === 'export');
  for (const m of [...auto.slice(24), ...rest.slice(49)]) await WORK.del('moments', m.id);
}
// Keeps the open thumbnail as it is right now.
async function keepNow(why, note) {
  await saveNow();
  const id = P.id;
  await queue(async () => {
    const [d, r] = await Promise.all([DB.get('projects', id), DB.get('recent', id)]);
    if (!d?.V.length || !r) return;
    const now = Date.now();
    await keepMoment(d, r.thumb, now, why, note);
    await DB.put('recent', { ...r, kept: now, ...(why === 'export' ? { exported: now } : {}) });
  });
}

// === deleting
// Deleted thumbnails wait in "Deleted" for 30 days. Files nobody points to any more go a day later, because another tab may need them.
const destroyWork = id => queue(() => destroy(id));
async function destroy(id) {
  for (const k of await WORK.keys('moments', within(id))) await WORK.del('moments', k);
  await DB.del('projects', id);
  await DB.del('recent', id);
}
const emptyBin = () => queue(tidy);
async function tidy() {
  for (const r of await DB.all('recent')) if (r.deleted && Date.now() - r.deleted > 30 * DAY) await destroy(r.id);
  const used = new Set(projectPics());
  for (const d of [...(await DB.all('projects')), ...(await WORK.all('moments'))])
    for (const x of [...(d.pics || []), ...(d.fonts || [])]) used.add(x.id || x);
  for (const id of await WORK.keys('files'))
    if (!used.has(id) && Date.now() - ((await WORK.get('files', id))?.at || 0) > DAY) await WORK.del('files', id);
}

// === backup
// One file with everything: a zip with a list, and the photos beside it.
const bases = () => [
  [WORK, ['files', 'moments', 'folders']],
  [KIT, ['fonts', 'templates']],
  [DB, ['photos', 'projects', 'recent']],
];
async function packBackup() {
  const files = [],
    out = { framecut: 'backup', version: 1, made: Date.now(), look: savedLook(), areas: savedAreas(), stores: {} },
    add = blob => {
      files.push({ name: 'files/' + files.length, blob });
      return files.at(-1).name;
    };
  for (const [base, names] of bases())
    for (const n of names)
      out.stores[n] = await deep(await base.all(n), x =>
        x instanceof Blob
          ? { $file: add(x), mime: x.type }
          : x instanceof ArrayBuffer
            ? { $bytes: add(new Blob([x])) }
            : undefined,
      );
  return zip([{ name: 'backup.json', blob: new Blob([JSON.stringify(out)]) }, ...files]);
}
const isBackup = async f => new DataView(await f.slice(0, 4).arrayBuffer()).getUint32(0) === 0x504b0304;
// Adds what is in a backup to what is here. The newer copy of a thumbnail wins, and the older one stays as an earlier version.
async function unpackBackup(file) {
  const parts = await unzip(file),
    list = parts.get('backup.json'),
    d = list && JSON.parse(await list.text());
  if (d?.framecut !== 'backup' || d.version !== 1 || !d.stores) throw Error('data');
  const part = n => {
      if (!parts.has(n)) throw Error('data');
      return parts.get(n);
    },
    read = async n =>
      (
        await deep(Array.isArray(d.stores[n]) ? d.stores[n] : [], async x => {
          if (typeof x?.$file === 'string')
            return part(x.$file).slice(
              0,
              undefined,
              /^image\/(png|jpeg|webp)$/.test(x.mime) ? x.mime : 'application/octet-stream',
            );
          if (typeof x?.$bytes === 'string') return part(x.$bytes).arrayBuffer();
        })
      ).filter(r => /^[\w|-]{1,80}$/.test(r?.id));
  const count = { added: 0, newer: 0, same: 0 };
  await saveNow();
  await queue(async () => {
    for (const [base, names] of bases())
      for (const n of names) {
        if (base === DB && n !== 'photos') continue;
        const have = new Set(await base.keys(n));
        for (const r of await read(n)) if (!have.has(r.id)) await base.put(n, n === 'files' ? { ...r, at: Date.now() } : r);
      }
    const works = new Map((await read('projects')).map(p => [p.id, p]));
    for (const r of await read('recent')) {
      const p = works.get(r.id);
      if (p?.P?.id !== r.id || !Array.isArray(p.V) || !(r.thumb instanceof Blob)) continue;
      const [mine, note] = await Promise.all([DB.get('projects', r.id), DB.get('recent', r.id)]);
      if (note && note.updated >= r.updated) {
        count.same++;
        continue;
      }
      if (mine?.V.length) await keepMoment(mine, note.thumb, note.updated, 'auto');
      await DB.put('projects', p);
      await DB.put('recent', { ...r, name: String(r.name), updated: +r.updated || Date.now() });
      note ? count.newer++ : count.added++;
    }
  });
  if (!localStorage.getItem('fc5-look') && d.look) localStorage.setItem('fc5-look', JSON.stringify(d.look));
  for (const [code, names] of Object.entries(d.areas || {}))
    if (MAPNAMES[code] && !savedAreas()[code] && Array.isArray(names) && names.every(n => typeof n === 'string'))
      keepAreas(code, names);
  await loadKit();
  return count;
}
