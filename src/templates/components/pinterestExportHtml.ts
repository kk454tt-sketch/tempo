import { PinterestSiteData } from '@/types/event';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Generates a self-contained, single-file HTML storefront reflecting all user
 * edits (products, affiliate tags, localized currencies, search & country switcher).
 */
export function generatePinterestExportHtml(data: PinterestSiteData): string {
  const isDark = data.themeMode === 'obsidian';
  const serialized = JSON.stringify(data).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(data.brandName)} — Curated Pinterest Finds</title>
  <style>
    :root {
      --bg: ${isDark ? '#090d16' : data.themeMode === 'editorial' ? '#faf6f0' : '#f8fafc'};
      --card: ${isDark ? '#0f172a' : '#ffffff'};
      --border: ${isDark ? '#1e293b' : '#e2e8f0'};
      --text: ${isDark ? '#ffffff' : '#0f172a'};
      --muted: ${isDark ? '#94a3b8' : '#475569'};
      --accent: ${escapeHtml(data.accentColor || '#E60023')};
      --amber: #f59e0b;
    }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, sans-serif; background: var(--bg); color: var(--text); }
    .wrap { max-width: 1120px; margin: 0 auto; padding: 0 20px; }
    header { position: sticky; top: 0; z-index: 20; background: var(--card); border-bottom: 1px solid var(--border); }
    .nav { height: 64px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 18px; }
    .dot { width: 12px; height: 12px; border-radius: 999px; background: var(--accent); display: inline-block; }
    select, input { font: inherit; background: var(--card); color: var(--text); border: 1px solid var(--border); border-radius: 10px; padding: 8px 12px; }
    .hero { margin: 28px 0; padding: 32px; border-radius: 24px; border: 1px solid var(--border); background: var(--card); }
    .badge { display: inline-block; padding: 5px 12px; border-radius: 999px; font-size: 11px; font-weight: 800; text-transform: uppercase; background: rgba(230,0,35,0.14); color: #e60023; }
    h1 { font-size: clamp(28px, 4vw, 44px); margin: 14px 0 10px; line-height: 1.1; }
    .sub { color: var(--muted); max-width: 640px; line-height: 1.55; }
    .controls { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin: 24px 0 16px; }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip { border: 1px solid var(--border); background: var(--card); color: var(--text); padding: 7px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; cursor: pointer; }
    .chip.active { background: var(--amber); border-color: var(--amber); color: #0f172a; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 18px; }
    .card { border: 1px solid var(--border); background: var(--card); border-radius: 18px; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; }
    .card img { width: 100%; aspect-ratio: 1 / 1; object-fit: cover; display: block; background: #e2e8f0; }
    .card-body { padding: 14px; }
    .cat { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
    .title { font-size: 15px; font-weight: 700; margin: 4px 0 0; }
    .card-foot { padding: 12px 14px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .btn { border: 0; border-radius: 10px; padding: 8px 13px; background: var(--amber); color: #0f172a; font-weight: 800; font-size: 12px; cursor: pointer; text-decoration: none; }
    footer { margin-top: 48px; border-top: 1px solid var(--border); padding: 24px 0; font-size: 12px; color: var(--muted); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; }
  </style>
</head>
<body>
  <header>
    <div class="wrap nav">
      <div class="brand"><span class="dot"></span><span>${escapeHtml(data.brandName)}</span></div>
      <select id="countrySel" aria-label="Amazon Country Store">
        <option value="US">🇺🇸 Amazon US ($)</option>
        <option value="IN">🇮🇳 Amazon India (₹)</option>
        <option value="BR">🇧🇷 Amazon Brazil (R$)</option>
        <option value="MX">🇲🇽 Amazon Mexico (MX$)</option>
        <option value="ID">🇮🇩 Indonesia (US Fallback)</option>
      </select>
    </div>
  </header>
  <main class="wrap">
    <section class="hero">
      <span class="badge">${escapeHtml(data.heroBadge)}</span>
      <h1>${escapeHtml(data.heroTitle)}</h1>
      <p class="sub">${escapeHtml(data.heroSubtitle)}</p>
    </section>
    <div class="controls">
      <div id="catChips" class="chips"></div>
      <input id="searchBox" type="search" placeholder="Search products..." />
    </div>
    <section id="grid" class="grid"></section>
    <footer>
      <span>${escapeHtml(data.brandName)}</span>
      <span>${escapeHtml(data.disclosureText)}</span>
    </footer>
  </main>
  <script>
    const DATA = ${serialized};
    let country = DATA.defaultCountry || 'US';
    let category = 'All';
    let q = '';
    const sel = document.getElementById('countrySel');
    sel.value = country;
    sel.addEventListener('change', (e) => { country = e.target.value; render(); });
    document.getElementById('searchBox').addEventListener('input', (e) => { q = e.target.value.toLowerCase(); render(); });

    function fmt(amount, currency) {
      if (amount == null) return 'View Price';
      try { return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount); }
      catch { return currency + ' ' + amount; }
    }
    function affUrl(url, storeCode) {
      const tag = (DATA.affiliateTags || {})[storeCode];
      if (!tag) return url;
      try { const u = new URL(url); u.searchParams.set('tag', tag); return u.toString(); } catch { return url; }
    }
    function renderChips() {
      const cats = ['All', ...(DATA.categories || [])];
      const host = document.getElementById('catChips');
      host.innerHTML = '';
      cats.forEach((c) => {
        const b = document.createElement('button');
        b.className = 'chip' + (c === category ? ' active' : '');
        b.textContent = c;
        b.onclick = () => { category = c; render(); };
        host.appendChild(b);
      });
    }
    function render() {
      renderChips();
      const grid = document.getElementById('grid');
      const storeKey = country === 'ID' ? 'US' : country;
      const list = (DATA.products || []).filter((p) =>
        p.isPublished &&
        (category === 'All' || p.category === category) &&
        (!q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
      );
      grid.innerHTML = list.map((p) => {
        const link = (p.links && (p.links[storeKey] || p.links.US)) || {};
        const price = fmt(link.price, link.currency || 'USD');
        const buy = affUrl(link.url || 'https://www.amazon.com', storeKey);
        return '<article class="card">' +
          '<div><img src="' + p.imageUrl + '" alt="" />' +
          '<div class="card-body"><div class="cat">' + p.category + '</div><div class="title">' + p.name + '</div></div></div>' +
          '<div class="card-foot"><strong>' + price + '</strong>' +
          (link.inStock ? '<a class="btn" target="_blank" rel="noopener noreferrer" href="' + buy + '">Buy ' + storeKey + ' ↗</a>' : '<span>Out of stock</span>') +
          '</div></article>';
      }).join('');
    }
    render();
  </script>
</body>
</html>`;
}
