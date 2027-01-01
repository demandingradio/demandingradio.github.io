// Outback: all the notes in one file: a page that opens in any browser, with the same notes inside it as plain data for whoever’s fixing things (test/look/notes.mjs reads it).
P.parts.notes.file = (pad) => {
  const { N } = pad;

  const safe = (s) => String(s).replace(/[&<>"]/g, (q) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[q]),
    two = (n) => String(n).padStart(2, '0'),
    stamp = (t) => {
      const d = new Date(t);
      return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}`;
    };

  const page = () => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Outback, playtest notes</title><style>
body{margin:0;background:#3a2420;color:#3a2420;font:17px/1.5 Georgia,serif}main{max-width:980px;margin:0 auto;padding:28px}
h1{color:#ffe9c0;font-size:26px}article{background:#f9e8c2;border:3px solid #7a4a2c;padding:18px;margin:0 0 22px}
img{width:100%;image-rendering:pixelated;display:block;border:2px solid #7a4a2c;box-sizing:border-box}p{white-space:pre-wrap;margin:14px 0 6px;font-size:20px}small{color:#8a5a3c}
</style></head><body><main><h1>Outback ${safe(P.VERSION)}: ${N.list.length} playtest note${N.list.length === 1 ? '' : 's'}</h1>
${N.list
  .map(
    (q, i) =>
      `<article><img alt="" src="${q.pic}"><p><b>${i + 1}.</b> ${safe(q.s)}</p><small>${safe(q.where)}, ${safe(q.day)}, ${safe(q.time)}, ${safe(q.sky)}${q.open ? ', with ' + safe(q.open) + ' open' : ''}</small></article>`,
  )
  .join('\n')}
</main><script type="application/json" id="notes">${JSON.stringify(N.list.map((q) => ({ ...q, pic: undefined }))).replace(/</g, '\\u003c')}</script></body></html>`;

  N.page = page;
  N.name = () => `outback-notes-${stamp(Date.now())}.html`;
  // hands it to the browser, which puts it in Downloads
  N.save = () => {
    const a = document.createElement('a'),
      u = URL.createObjectURL(new Blob([page()], { type: 'text/html' }));
    a.href = u;
    a.download = N.name();
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
    return a.download;
  };
};
