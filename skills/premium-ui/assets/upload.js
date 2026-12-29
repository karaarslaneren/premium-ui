// Photo upload on one native file input: add, drop, paste, preview, remove. Markup and rules:
// references/recipes.md, "Photo upload". Needs <script type="module">; change the Turkish strings and limits.
// After a page swap without a load (wire:navigate): call photoUpload() again.
const MAX = 5, MB = 10, done = new WeakSet();
export function photoUpload() {
  const inp = document.getElementById('foto'), up = document.getElementById('up'), kare = document.getElementById('kare'), durum = document.getElementById('durum'); if (!inp || done.has(inp)) return; done.add(inp);
  let files = [];
  function put(list) {
    const no = [];
    for (const f of list) {
      if (!f.type.startsWith('image/') && !/\.hei[cf]$/i.test(f.name)) // some browsers report no type for HEIC
        no.push(`${f.name} fotoğraf değil`);
      else if (f.size > MB * 1e6) no.push(`${f.name} ${Math.ceil(f.size / 1e6)} MB, sınır ${MB} MB`);
      else if (files.some((x) => x.name === f.name && x.size === f.size)) continue;
      else if (files.length >= MAX) no.push(`${f.name} sığmadı, en çok ${MAX} fotoğraf`);
      else files.push(f);
    }
    draw(no);
  }
  function draw(no = []) {
    const dt = new DataTransfer(); files.forEach((f) => dt.items.add(f)); inp.files = dt.files; // the input carries exactly what is shown
    kare.querySelectorAll('img').forEach((i) => URL.revokeObjectURL(i.src));
    kare.replaceChildren(...files.map((f, i) => {
      const li = document.createElement('li'), img = new Image(), b = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Kaldır' });
      img.src = URL.createObjectURL(f); img.alt = ''; img.width = img.height = 104; img.onerror = () => img.replaceWith(f.name); // HEIC has no preview in most browsers
      b.setAttribute('aria-label', `${f.name}, kaldır`);
      b.onclick = () => { files.splice(i, 1); draw(); (kare.querySelectorAll('button')[Math.min(i, files.length - 1)] || inp).focus(); };
      li.append(img, b); return li;
    }));
    durum.textContent = [files.length ? `${files.length} fotoğraf hazır.` : '', ...no].filter(Boolean).join(' ');
  }
  inp.addEventListener('change', () => put([...inp.files]));
  inp.form?.addEventListener('reset', () => { files = []; draw(); });
  for (const t of ['dragover', 'drop']) up.addEventListener(t, (e) => { e.preventDefault(); if (t === 'drop') put(e.dataTransfer.files); });
  addEventListener('paste', (e) => { if (inp.isConnected && e.clipboardData.files.length) put(e.clipboardData.files); });
}
photoUpload();
