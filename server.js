'use strict';

const express = require('express');
const multer  = require('multer');
const sharp   = require('sharp');

const app    = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });
const PORT   = process.env.PORT || 3000;

// ─── MIME / extension maps ────────────────────────────────────────────────────
const MIME = {
  jpeg: 'image/jpeg',
  jpg:  'image/jpeg',
  png:  'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  gif:  'image/gif',
  tiff: 'image/tiff',
  bmp:  'image/bmp',
};

const EXT = {
  jpeg: 'jpg',
  jpg:  'jpg',
  png:  'png',
  webp: 'webp',
  avif: 'avif',
  gif:  'gif',
  tiff: 'tiff',
  bmp:  'bmp',
};

// ─── Routes ───────────────────────────────────────────────────────────────────
app.get('/', (_req, res) => res.send(html()));

app.post('/convert', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });

    const format = (req.body.format || '').toLowerCase();
    if (!MIME[format]) return res.status(400).json({ error: 'Unsupported format.' });

    const sharpFormat = format === 'jpg' ? 'jpeg' : format;
    const buffer = await sharp(req.file.buffer).toFormat(sharpFormat).toBuffer();

    const ext      = EXT[format];
    const baseName = req.file.originalname.replace(/\.[^.]+$/, '');
    const outName  = `${baseName}.${ext}`;

    res.set('Content-Type', MIME[format]);
    res.set('Content-Disposition', `attachment; filename="${outName}"`);
    res.send(buffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Conversion failed.' });
  }
});

app.listen(PORT, () => console.log(`✅  Image Converter running → http://localhost:${PORT}`));

// ─── Embedded HTML ────────────────────────────────────────────────────────────
function html() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>ImageShift · Format Converter</title>
<meta name="description" content="Convert images between JPG, PNG, WEBP, AVIF, GIF, TIFF and BMP instantly — no upload to the cloud, processed in memory."/>
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#0d0f14;
  --surface:#161b26;
  --surface2:#1e2535;
  --border:#2a3347;
  --accent:#6c63ff;
  --accent2:#a78bfa;
  --success:#22c55e;
  --danger:#ef4444;
  --text:#e8eaf0;
  --muted:#6b7280;
  --radius:16px;
  --shadow:0 8px 40px rgba(0,0,0,.45);
}
body{
  background:var(--bg);
  color:var(--text);
  font-family:'Segoe UI',system-ui,sans-serif;
  min-height:100vh;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  padding:24px 16px;
  background-image:
    radial-gradient(ellipse 80% 50% at 50% -20%,rgba(108,99,255,.18),transparent),
    radial-gradient(ellipse 60% 40% at 80% 110%,rgba(167,139,250,.1),transparent);
}
header{text-align:center;margin-bottom:40px}
header h1{
  font-size:clamp(1.8rem,4vw,2.6rem);
  font-weight:800;
  background:linear-gradient(135deg,var(--accent),var(--accent2));
  -webkit-background-clip:text;
  -webkit-text-fill-color:transparent;
  background-clip:text;
  letter-spacing:-.03em;
}
header p{color:var(--muted);margin-top:6px;font-size:.95rem}

.card{
  background:var(--surface);
  border:1px solid var(--border);
  border-radius:var(--radius);
  box-shadow:var(--shadow);
  padding:36px 32px;
  width:100%;
  max-width:540px;
}

/* ── Drop Zone ── */
#drop-zone{
  border:2px dashed var(--border);
  border-radius:12px;
  padding:48px 24px;
  text-align:center;
  cursor:pointer;
  transition:border-color .25s,background .25s,transform .15s;
  position:relative;
  overflow:hidden;
}
#drop-zone:hover,#drop-zone.drag-over{
  border-color:var(--accent);
  background:rgba(108,99,255,.07);
  transform:scale(1.01);
}
#drop-zone svg{opacity:.45;margin-bottom:12px;display:block;margin-inline:auto}
#drop-zone p{color:var(--muted);font-size:.9rem}
#drop-zone p strong{color:var(--text)}
#file-input{display:none}

/* ── Preview ── */
#preview-wrap{display:none;margin-top:24px;text-align:center}
#thumb{
  max-width:100%;
  max-height:220px;
  border-radius:10px;
  object-fit:contain;
  border:1px solid var(--border);
  box-shadow:0 4px 20px rgba(0,0,0,.35);
}
#file-info{
  display:flex;
  align-items:center;
  gap:10px;
  margin-top:14px;
  flex-wrap:wrap;
  justify-content:center;
}
.badge{
  display:inline-flex;
  align-items:center;
  gap:5px;
  background:rgba(108,99,255,.18);
  border:1px solid rgba(108,99,255,.35);
  color:var(--accent2);
  font-size:.78rem;
  font-weight:700;
  letter-spacing:.06em;
  padding:4px 10px;
  border-radius:999px;
  text-transform:uppercase;
}
#file-name{color:var(--muted);font-size:.82rem;word-break:break-all}

/* ── Controls ── */
#controls{display:none;margin-top:22px}
label[for="format-select"]{
  display:block;
  font-size:.82rem;
  font-weight:600;
  color:var(--muted);
  margin-bottom:6px;
  letter-spacing:.05em;
  text-transform:uppercase;
}
#format-select{
  width:100%;
  background:var(--surface2);
  border:1px solid var(--border);
  color:var(--text);
  padding:11px 14px;
  border-radius:10px;
  font-size:.95rem;
  appearance:none;
  cursor:pointer;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat:no-repeat;
  background-position:right 14px center;
  transition:border-color .2s;
}
#format-select:focus{outline:none;border-color:var(--accent)}

#convert-btn{
  margin-top:16px;
  width:100%;
  padding:13px;
  background:linear-gradient(135deg,var(--accent),#8b5cf6);
  color:#fff;
  border:none;
  border-radius:10px;
  font-size:1rem;
  font-weight:700;
  cursor:pointer;
  letter-spacing:.03em;
  transition:opacity .2s,transform .15s,box-shadow .2s;
  box-shadow:0 4px 20px rgba(108,99,255,.35);
}
#convert-btn:hover:not(:disabled){opacity:.9;transform:translateY(-1px);box-shadow:0 6px 28px rgba(108,99,255,.5)}
#convert-btn:disabled{opacity:.5;cursor:not-allowed;transform:none}

/* ── Progress ── */
#progress-wrap{display:none;margin-top:22px}
#progress-label{font-size:.82rem;color:var(--muted);margin-bottom:7px;display:flex;justify-content:space-between}
#progress-track{
  height:8px;
  background:var(--surface2);
  border-radius:999px;
  overflow:hidden;
}
#progress-bar{
  height:100%;
  width:0%;
  background:linear-gradient(90deg,var(--accent),var(--accent2));
  border-radius:999px;
  transition:width .3s ease;
  animation:shimmer 1.5s infinite;
  background-size:200% 100%;
}
@keyframes shimmer{
  0%{background-position:200% center}
  100%{background-position:-200% center}
}

/* ── Actions after conversion ── */
#result-wrap{display:none;margin-top:22px;text-align:center}
#download-btn{
  display:inline-flex;
  align-items:center;
  gap:8px;
  padding:13px 28px;
  background:linear-gradient(135deg,var(--success),#16a34a);
  color:#fff;
  border:none;
  border-radius:10px;
  font-size:1rem;
  font-weight:700;
  cursor:pointer;
  box-shadow:0 4px 20px rgba(34,197,94,.3);
  transition:opacity .2s,transform .15s;
}
#download-btn:hover{opacity:.9;transform:translateY(-1px)}
#reset-btn{
  display:none;
  margin-top:14px;
  background:none;
  border:1px solid var(--border);
  color:var(--muted);
  padding:9px 20px;
  border-radius:10px;
  font-size:.88rem;
  cursor:pointer;
  transition:border-color .2s,color .2s;
}
#reset-btn:hover{border-color:var(--accent2);color:var(--accent2)}

#error-msg{
  display:none;
  margin-top:16px;
  padding:11px 14px;
  background:rgba(239,68,68,.1);
  border:1px solid rgba(239,68,68,.3);
  color:#f87171;
  border-radius:10px;
  font-size:.88rem;
  text-align:center;
}

@media(max-width:480px){
  .card{padding:24px 18px}
  #drop-zone{padding:36px 16px}
}
</style>
</head>
<body>
<header>
  <h1>⚡ ImageShift</h1>
  <p>Convert images instantly — 100% in-memory, no cloud storage</p>
</header>

<div class="card">
  <!-- Drop Zone -->
  <div id="drop-zone" role="button" tabindex="0" aria-label="Upload image">
    <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4">
      <rect x="3" y="3" width="18" height="18" rx="3"/>
      <circle cx="8.5" cy="8.5" r="1.5"/>
      <polyline points="21 15 16 10 5 21"/>
    </svg>
    <p><strong>Drag &amp; drop</strong> an image here</p>
    <p style="margin-top:6px;font-size:.8rem">or <strong style="color:var(--accent);text-decoration:underline">click to browse</strong></p>
    <p style="margin-top:10px;font-size:.75rem">JPG · PNG · WEBP · AVIF · GIF · TIFF · BMP</p>
    <input type="file" id="file-input" accept="image/*"/>
  </div>

  <!-- Preview -->
  <div id="preview-wrap">
    <img id="thumb" src="" alt="Preview"/>
    <div id="file-info">
      <span class="badge" id="format-badge"></span>
      <span id="file-name"></span>
    </div>
  </div>

  <!-- Controls -->
  <div id="controls">
    <label for="format-select">Convert to</label>
    <select id="format-select"></select>
    <button id="convert-btn">Convert Image</button>
  </div>

  <!-- Progress -->
  <div id="progress-wrap">
    <div id="progress-label">
      <span>Converting…</span><span id="pct">0%</span>
    </div>
    <div id="progress-track"><div id="progress-bar"></div></div>
  </div>

  <!-- Result -->
  <div id="result-wrap">
    <button id="download-btn">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
      Download
    </button>
    <br/>
    <button id="reset-btn">↩ Convert another image</button>
  </div>

  <!-- Error -->
  <div id="error-msg"></div>
</div>

<script>
(function(){
  const FORMATS = ['jpeg','png','webp','avif','gif','tiff','bmp'];
  const LABEL   = {jpeg:'JPG',png:'PNG',webp:'WEBP',avif:'AVIF',gif:'GIF',tiff:'TIFF',bmp:'BMP'};
  const MIME_MAP= {
    'image/jpeg':'jpeg','image/jpg':'jpeg','image/png':'png',
    'image/webp':'webp','image/avif':'avif','image/gif':'gif',
    'image/tiff':'tiff','image/bmp':'bmp'
  };

  let currentFile = null;
  let downloadBlob = null;
  let downloadName = '';

  const dropZone    = document.getElementById('drop-zone');
  const fileInput   = document.getElementById('file-input');
  const previewWrap = document.getElementById('preview-wrap');
  const thumb       = document.getElementById('thumb');
  const formatBadge = document.getElementById('format-badge');
  const fileName    = document.getElementById('file-name');
  const controls    = document.getElementById('controls');
  const formatSel   = document.getElementById('format-select');
  const convertBtn  = document.getElementById('convert-btn');
  const progressWrap= document.getElementById('progress-wrap');
  const progressBar = document.getElementById('progress-bar');
  const pctLabel    = document.getElementById('pct');
  const resultWrap  = document.getElementById('result-wrap');
  const downloadBtn = document.getElementById('download-btn');
  const resetBtn    = document.getElementById('reset-btn');
  const errorMsg    = document.getElementById('error-msg');

  // ── Upload triggers ──────────────────────────────────────────────────────
  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('keydown', e => { if(e.key==='Enter'||e.key===' ') fileInput.click(); });
  fileInput.addEventListener('change', () => { if(fileInput.files[0]) handleFile(fileInput.files[0]); });

  dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const f = e.dataTransfer.files[0];
    if(f) handleFile(f);
  });

  // ── Handle selected file ─────────────────────────────────────────────────
  function handleFile(file) {
    if(!file.type.startsWith('image/')) { showError('Please select a valid image file.'); return; }
    currentFile   = file;
    downloadBlob  = null;
    hideError();

    // Detect format
    const detected = MIME_MAP[file.type] || 'jpeg';

    // Thumbnail
    const url = URL.createObjectURL(file);
    thumb.src = url;
    formatBadge.textContent = LABEL[detected] || detected.toUpperCase();
    fileName.textContent    = file.name;
    previewWrap.style.display = 'block';

    // Populate format dropdown (exclude detected)
    formatSel.innerHTML = '';
    FORMATS.filter(f => f !== detected).forEach(f => {
      const opt = document.createElement('option');
      opt.value = f; opt.textContent = LABEL[f];
      formatSel.appendChild(opt);
    });

    controls.style.display  = 'block';
    resultWrap.style.display = 'none';
    resetBtn.style.display   = 'none';
    progressWrap.style.display = 'none';
    setProgress(0);
  }

  // ── Convert ──────────────────────────────────────────────────────────────
  convertBtn.addEventListener('click', async () => {
    if(!currentFile) return;
    hideError();
    convertBtn.disabled = true;
    resultWrap.style.display = 'none';
    resetBtn.style.display = 'none';

    // Animate progress bar
    progressWrap.style.display = 'block';
    setProgress(0);
    let pct = 0;
    const interval = setInterval(() => {
      pct = Math.min(pct + Math.random() * 8, 88);
      setProgress(pct);
    }, 200);

    try {
      const fd = new FormData();
      fd.append('image', currentFile);
      fd.append('format', formatSel.value);

      const res = await fetch('/convert', { method:'POST', body: fd });

      clearInterval(interval);

      if(!res.ok) {
        const j = await res.json().catch(() => ({ error: 'Server error.' }));
        throw new Error(j.error || 'Conversion failed.');
      }

      setProgress(100);

      const blob = await res.blob();
      const ext  = formatSel.value === 'jpeg' ? 'jpg' : formatSel.value;
      const base = currentFile.name.replace(/\.[^.]+$/, '');
      downloadBlob = blob;
      downloadName = base + '.' + ext;

      setTimeout(() => {
        progressWrap.style.display = 'none';
        setProgress(0);
        resultWrap.style.display = 'block';
        triggerDownload();
      }, 400);

    } catch(err) {
      clearInterval(interval);
      progressWrap.style.display = 'none';
      setProgress(0);
      showError(err.message);
    } finally {
      convertBtn.disabled = false;
    }
  });

  // ── Download ─────────────────────────────────────────────────────────────
  downloadBtn.addEventListener('click', triggerDownload);
  function triggerDownload() {
    if(!downloadBlob) return;
    const url = URL.createObjectURL(downloadBlob);
    const a   = document.createElement('a');
    a.href = url; a.download = downloadName;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    resetBtn.style.display = 'block';
  }

  // ── Reset ────────────────────────────────────────────────────────────────
  resetBtn.addEventListener('click', () => {
    currentFile = null; downloadBlob = null;
    previewWrap.style.display = 'none';
    controls.style.display    = 'none';
    resultWrap.style.display  = 'none';
    resetBtn.style.display    = 'none';
    progressWrap.style.display = 'none';
    hideError();
    fileInput.value = '';
    thumb.src = '';
  });

  // ── Helpers ───────────────────────────────────────────────────────────────
  function setProgress(v) {
    progressBar.style.width = v + '%';
    pctLabel.textContent    = Math.round(v) + '%';
  }
  function showError(msg) {
    errorMsg.textContent    = '⚠ ' + msg;
    errorMsg.style.display  = 'block';
  }
  function hideError() { errorMsg.style.display = 'none'; }
})();
</script>
</body>
</html>`;
}
