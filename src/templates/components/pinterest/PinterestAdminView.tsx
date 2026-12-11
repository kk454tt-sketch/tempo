import React, { useMemo, useState } from 'react';
import {
  PinterestAnalyticsPoint,
  PinterestCampaignRow,
  PinterestProduct,
  PinterestSiteData,
  PinterestStoreCode,
} from '@/types/event';
import {
  PINTEREST_STORE_CODES,
  PINTEREST_STORES,
  PRODUCT_ARTWORK,
  buildBlankPinterestProduct,
  buildPinterestUtmUrl,
  formatPinterestPrice,
  sanitizeCampaign,
  sanitizeSlug,
} from '../pinterestDefaults';

interface PinterestAdminViewProps {
  siteData: PinterestSiteData;
  isPro: boolean;
  isDark: boolean;
  sessionClicks: number;
  sessionViews: number;
  countryClicks: Record<PinterestStoreCode, number>;
  activeCampaign: string | null;
  onUpdateSiteData: (next: PinterestSiteData) => void;
  onSimulateCampaign: (campaign: string, content?: string) => void;
  onNotify: (msg: string) => void;
}

type AdminSubTab = 'catalog' | 'pin-links' | 'analytics' | 'settings';

const AreaSvgChart: React.FC<{
  points: PinterestAnalyticsPoint[];
  isDark: boolean;
}> = ({ points, isDark }) => {
  const width = 640;
  const height = 210;
  const pad = { top: 16, right: 16, bottom: 28, left: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = Math.max(
    10,
    ...points.map((p) => Math.max(p.views, p.clicks))
  );

  const getX = (i: number) =>
    pad.left + (points.length <= 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
  const getY = (val: number) => pad.top + plotH - (val / maxVal) * plotH;

  const clicksLine = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${getX(i).toFixed(1)},${getY(p.clicks).toFixed(1)}`)
    .join(' ');
  const viewsLine = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${getX(i).toFixed(1)},${getY(p.views).toFixed(1)}`)
    .join(' ');
  const clicksArea =
    points.length > 0
      ? `${clicksLine} L${getX(points.length - 1).toFixed(1)},${pad.top + plotH} L${getX(0).toFixed(1)},${pad.top + plotH} Z`
      : '';

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 overflow-visible">
      <defs>
        <linearGradient id="proClicksGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
        const y = pad.top + plotH * (1 - t);
        const label = Math.round(maxVal * t);
        return (
          <g key={t}>
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={y}
              y2={y}
              stroke={isDark ? '#1e293b' : '#e2e8f0'}
              strokeWidth="1"
            />
            <text
              x={pad.left - 8}
              y={y}
              textAnchor="end"
              dominantBaseline="central"
              fontSize="10"
              fill={isDark ? '#94a3b8' : '#64748b'}
            >
              {label}
            </text>
          </g>
        );
      })}
      <path d={viewsLine} fill="none" stroke={isDark ? '#64748b' : '#94a3b8'} strokeWidth="2" strokeDasharray="4 4" />
      <path d={clicksArea} fill="url(#proClicksGrad)" />
      <path d={clicksLine} fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={p.day}>
          <circle cx={getX(i)} cy={getY(p.clicks)} r="4" fill="#F59E0B" stroke={isDark ? '#0f172a' : '#fff'} strokeWidth="2">
            <title>{`${p.day}: ${p.views} views, ${p.clicks} clicks`}</title>
          </circle>
          <text
            x={getX(i)}
            y={height - 6}
            textAnchor="middle"
            fontSize="10"
            fill={isDark ? '#94a3b8' : '#64748b'}
          >
            {p.day}
          </text>
        </g>
      ))}
    </svg>
  );
};

export const PinterestAdminView: React.FC<PinterestAdminViewProps> = ({
  siteData,
  isPro,
  isDark,
  sessionClicks,
  sessionViews,
  countryClicks,
  activeCampaign,
  onUpdateSiteData,
  onSimulateCampaign,
  onNotify,
}) => {
  const [subTab, setSubTab] = useState<AdminSubTab>(isPro ? 'analytics' : 'catalog');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [campaign, setCampaign] = useState('spring-home-finds');
  const [utmContent, setUtmContent] = useState('hero-pin-1');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>(() =>
    siteData.products[0] ? [siteData.products[0].id] : []
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [baseDomain, setBaseDomain] = useState(() =>
    typeof window !== 'undefined' ? window.location.origin : 'https://affhub.store'
  );

  const cardClass = isDark
    ? 'rounded-2xl border border-slate-800 bg-slate-900/90 p-5 text-white'
    : 'rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-sm';
  const inputClass = isDark
    ? 'w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none'
    : 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return siteData.products;
    return siteData.products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
    );
  }, [siteData.products, searchTerm]);

  const editingProduct = useMemo(
    () => siteData.products.find((p) => p.id === editingId) || null,
    [siteData.products, editingId]
  );

  const updateProduct = (id: string, patch: Partial<PinterestProduct>) => {
    const nextProducts = siteData.products.map((p) => (p.id === id ? { ...p, ...patch } : p));
    onUpdateSiteData({ ...siteData, products: nextProducts });
  };

  const handleAddProduct = () => {
    const created = buildBlankPinterestProduct(siteData.products.length + 1);
    onUpdateSiteData({
      ...siteData,
      products: [created, ...siteData.products],
    });
    setEditingId(created.id);
    onNotify('Added new product to catalog!');
  };

  const handleDuplicateProduct = (p: PinterestProduct) => {
    const dup: PinterestProduct = {
      ...JSON.parse(JSON.stringify(p)),
      id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: `${p.name} (Copy)`,
      slug: `${p.slug}-copy`,
      isFeatured: false,
    };
    onUpdateSiteData({
      ...siteData,
      products: [dup, ...siteData.products],
    });
    setEditingId(dup.id);
    onNotify('Product duplicated!');
  };

  const handleDeleteProduct = (id: string) => {
    onUpdateSiteData({
      ...siteData,
      products: siteData.products.filter((p) => p.id !== id),
    });
    if (editingId === id) setEditingId(null);
    onNotify('Product deleted from catalog.');
  };

  const handleProductImageUpload = (productId: string, file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Please pick a PNG, JPG, or WebP image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      if (dataUrl) {
        updateProduct(productId, {
          imageUrl: dataUrl,
          galleryUrls: [dataUrl],
        });
        onNotify('Product image uploaded!');
      }
    };
    reader.readAsDataURL(file);
  };

  const cleanCampaign = campaign.trim().replace(/-+$/, '') || 'spring-home-finds';

  const generatedLinks = useMemo(() => {
    const activeIds = isPro
      ? selectedProductIds
      : selectedProductIds.slice(0, 1);
    return siteData.products
      .filter((p) => p.isPublished && activeIds.includes(p.id))
      .map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        url: buildPinterestUtmUrl({
          baseUrl: baseDomain,
          slug: p.slug,
          campaign: cleanCampaign,
          content: utmContent,
        }),
      }));
  }, [baseDomain, cleanCampaign, isPro, selectedProductIds, siteData.products, utmContent]);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onNotify('Copied to clipboard!');
      setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1800);
    } catch {
      onNotify('Copy failed — please select manually.');
    }
  };

  const downloadCsv = () => {
    if (generatedLinks.length === 0) return;
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const rows = [
      'product_name,slug,campaign,utm_url',
      ...generatedLinks.map(
        (r) => `${esc(r.name)},${esc(r.slug)},${esc(cleanCampaign)},${esc(r.url)}`
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pinterest-pin-links-${cleanCampaign}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded Pinterest CSV!');
  };

  const analyticsSeries = useMemo(() => {
    const base = siteData.analyticsSeries || [
      { day: 'Mon', views: 120, clicks: 18 },
      { day: 'Tue', views: 180, clicks: 27 },
      { day: 'Wed', views: 210, clicks: 35 },
      { day: 'Thu', views: 260, clicks: 44 },
      { day: 'Fri', views: 310, clicks: 52 },
      { day: 'Sat', views: 390, clicks: 71 },
      { day: 'Sun', views: 420, clicks: 85 },
    ];
    return base.map((pt, idx) =>
      idx === base.length - 1
        ? { ...pt, views: pt.views + sessionViews, clicks: pt.clicks + sessionClicks }
        : pt
    );
  }, [siteData.analyticsSeries, sessionClicks, sessionViews]);

  const totalViews = analyticsSeries.reduce((sum, p) => sum + p.views, 0);
  const totalClicks = analyticsSeries.reduce((sum, p) => sum + p.clicks, 0);
  const ctr = totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(1) : '0.0';

  const campaignsList: PinterestCampaignRow[] = useMemo(() => {
    const base = siteData.campaigns || [];
    if (!activeCampaign) return base;
    const exists = base.some((c) => c.campaign === activeCampaign);
    if (exists) {
      return base.map((c) =>
        c.campaign === activeCampaign
          ? { ...c, views: c.views + sessionViews, clicks: c.clicks + sessionClicks }
          : c
      );
    }
    return [
      {
        campaign: activeCampaign,
        content: utmContent || undefined,
        views: Math.max(1, sessionViews),
        clicks: sessionClicks,
        topCountry: siteData.defaultCountry,
      },
      ...base,
    ];
  }, [activeCampaign, sessionClicks, sessionViews, siteData.campaigns, siteData.defaultCountry, utmContent]);

  const tabs: Array<{ id: AdminSubTab; label: string; icon: string }> = [
    ...(isPro ? [{ id: 'analytics' as const, label: 'Analytics', icon: 'monitoring' }] : []),
    { id: 'catalog', label: 'Catalog & Products', icon: 'inventory_2' },
    { id: 'pin-links', label: 'Pin Links Builder', icon: 'link' },
    { id: 'settings', label: 'Affiliate Tags', icon: 'tune' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Admin Top Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {isPro ? 'Pro Studio Admin & Analytics' : 'Storefront Admin & Pin Links'}
            </h2>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                isPro
                  ? 'bg-[#E60023] text-white'
                  : isDark
                  ? 'bg-slate-800 text-slate-300'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {isPro ? 'PRO' : 'FREE'}
            </span>
          </div>
          <p className={`text-xs mt-0.5 ${mutedText}`}>
            Manage products, Amazon Associate tags, and tracked Pinterest campaign URLs.
          </p>
        </div>

        <div
          className={`flex flex-wrap items-center gap-1 p-1 rounded-xl border ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'
          }`}
        >
          {tabs.map((t) => {
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? isDark
                      ? 'bg-[#F59E0B] text-slate-950 shadow-sm'
                      : 'bg-slate-900 text-white shadow-sm'
                    : isDark
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">{t.icon}</span>
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================= ANALYTICS (PRO) ================= */}
      {subTab === 'analytics' && isPro && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className={cardClass}>
              <p className={`text-[11px] font-semibold uppercase tracking-wider ${mutedText}`}>Total Views</p>
              <p className="text-2xl font-black mt-1">{totalViews.toLocaleString()}</p>
              <p className="text-[11px] text-emerald-500 font-semibold mt-1">
                +{sessionViews} this session
              </p>
            </div>
            <div className={cardClass}>
              <p className={`text-[11px] font-semibold uppercase tracking-wider ${mutedText}`}>Affiliate Clicks</p>
              <p className="text-2xl font-black mt-1 text-amber-500">{totalClicks.toLocaleString()}</p>
              <p className="text-[11px] text-emerald-500 font-semibold mt-1">
                +{sessionClicks} tracked /go clicks
              </p>
            </div>
            <div className={cardClass}>
              <p className={`text-[11px] font-semibold uppercase tracking-wider ${mutedText}`}>Click-Through Rate</p>
              <p className="text-2xl font-black mt-1">{ctr}%</p>
              <p className={`text-[11px] mt-1 ${mutedText}`}>Pinterest → Amazon CTR</p>
            </div>
            <div className={cardClass}>
              <p className={`text-[11px] font-semibold uppercase tracking-wider ${mutedText}`}>Live Pins</p>
              <p className="text-2xl font-black mt-1">
                {siteData.products.filter((p) => p.isPublished).length}
              </p>
              <p className={`text-[11px] mt-1 ${mutedText}`}>Across {siteData.categories.length} categories</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-[2fr_1fr] gap-6">
            <div className={cardClass}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold">Clicks &amp; Views Over Time</h3>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-0.5 bg-amber-500" /> Clicks
                  </span>
                  <span className="flex items-center gap-1.5 opacity-70">
                    <span className="w-2.5 h-0.5 bg-slate-400" /> Views
                  </span>
                </div>
              </div>
              <AreaSvgChart points={analyticsSeries} isDark={isDark} />
            </div>

            <div className={cardClass}>
              <h3 className="text-sm font-bold mb-4">Clicks by Country</h3>
              <div className="space-y-3.5">
                {PINTEREST_STORE_CODES.map((code) => {
                  const st = PINTEREST_STORES[code];
                  const baseCount =
                    code === 'US' ? 420 : code === 'IN' ? 310 : code === 'BR' ? 140 : 88;
                  const count = baseCount + (countryClicks[code] || 0);
                  const pct = Math.min(100, Math.round((count / 480) * 100));
                  return (
                    <div key={code} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">
                          {st.flag} {st.name}
                        </span>
                        <span className="font-mono font-bold">{count}</span>
                      </div>
                      <div
                        className={`h-2 rounded-full overflow-hidden ${
                          isDark ? 'bg-slate-800' : 'bg-slate-100'
                        }`}
                      >
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#E60023] to-[#F59E0B]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Campaigns Table */}
          <div className={cardClass}>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-bold">Pinterest Campaign Attribution</h3>
                <p className={`text-xs ${mutedText}`}>
                  Tracks <code>utm_campaign</code> &amp; <code>utm_content</code> from Pin Links.
                </p>
              </div>
              {activeCampaign && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500 text-xs font-bold">
                  Active UTM: {activeCampaign}
                </span>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr
                    className={`border-b uppercase tracking-wider text-[10px] ${
                      isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
                    }`}
                  >
                    <th className="py-2 pr-4">Campaign</th>
                    <th className="py-2 pr-4">Content</th>
                    <th className="py-2 pr-4 text-right">Views</th>
                    <th className="py-2 pr-4 text-right">Clicks</th>
                    <th className="py-2 pr-4 text-right">CTR</th>
                    <th className="py-2">Top Country</th>
                  </tr>
                </thead>
                <tbody className={isDark ? 'divide-y divide-slate-800' : 'divide-y divide-slate-100'}>
                  {campaignsList.map((row, idx) => {
                    const rowCtr = row.views > 0 ? ((row.clicks / row.views) * 100).toFixed(1) : '0.0';
                    return (
                      <tr key={`${row.campaign}-${idx}`}>
                        <td className="py-2.5 pr-4 font-bold">{row.campaign}</td>
                        <td className={`py-2.5 pr-4 font-mono ${mutedText}`}>{row.content || '—'}</td>
                        <td className="py-2.5 pr-4 text-right tabular-nums">{row.views}</td>
                        <td className="py-2.5 pr-4 text-right tabular-nums font-bold text-amber-500">
                          {row.clicks}
                        </td>
                        <td className="py-2.5 pr-4 text-right tabular-nums">{rowCtr}%</td>
                        <td className="py-2.5">
                          {PINTEREST_STORES[row.topCountry]?.flag} {row.topCountry}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= CATALOG MANAGER ================= */}
      {subTab === 'catalog' && (
        <div className="space-y-4">
          {!isPro && (
            <div className="rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
              <span>
                <strong>Session stats:</strong> {sessionViews} views · {sessionClicks} affiliate clicks tracked.
              </span>
              <span className="font-semibold">
                Upgrade to AffHub Pro for SVG Campaign Charts &amp; Bulk CSV!
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products in catalog..."
              className={`${inputClass} max-w-xs`}
            />
            <button
              type="button"
              onClick={handleAddProduct}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-slate-950 font-bold text-xs shadow cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Add Product</span>
            </button>
          </div>

          <div className="grid lg:grid-cols-[1.2fr_1fr] gap-5 items-start">
            {/* Product List */}
            <div className={`${cardClass} p-0 overflow-hidden`}>
              <div className="divide-y divide-slate-200/20">
                {filteredProducts.map((item) => {
                  const isEditing = editingId === item.id;
                  const usPrice = formatPinterestPrice(item.links.US?.price, 'USD');
                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 flex items-center gap-3 transition-colors ${
                        isEditing
                          ? isDark
                            ? 'bg-slate-800/80'
                            : 'bg-amber-50/70'
                          : isDark
                          ? 'hover:bg-slate-800/40'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <img
                        src={item.imageUrl || PRODUCT_ARTWORK.walnutStand}
                        alt={item.name}
                        className="w-12 h-12 rounded-xl object-cover shrink-0 bg-slate-100 border border-slate-200/40"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold truncate">{item.name}</p>
                          {item.isFeatured && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-500 text-[9px] font-bold">
                              HERO
                            </span>
                          )}
                          {!item.isPublished && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-500/20 text-slate-400 text-[9px] font-bold">
                              DRAFT
                            </span>
                          )}
                        </div>
                        <p className={`text-[11px] truncate ${mutedText}`}>
                          {item.category} · {usPrice || 'No price'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingId(isEditing ? null : item.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                            isEditing
                              ? 'bg-amber-500 text-slate-950'
                              : isDark
                              ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {isEditing ? 'Done' : 'Edit'}
                        </button>
                        {isPro && (
                          <button
                            type="button"
                            onClick={() => handleDuplicateProduct(item)}
                            className="p-1.5 rounded-lg hover:bg-slate-500/15 cursor-pointer"
                            title="Duplicate"
                          >
                            <span className="material-symbols-outlined text-[15px]">content_copy</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(item.id)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                          title="Delete"
                        >
                          <span className="material-symbols-outlined text-[15px]">delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Product Editor Drawer/Panel */}
            <div className={cardClass}>
              {editingProduct ? (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold">Edit Product</h3>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className={`text-xs font-semibold hover:underline cursor-pointer ${mutedText}`}
                    >
                      Close
                    </button>
                  </div>

                  <div>
                    <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Name</label>
                    <input
                      value={editingProduct.name}
                      onChange={(e) => updateProduct(editingProduct.id, { name: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Slug</label>
                      <input
                        value={editingProduct.slug}
                        onChange={(e) =>
                          updateProduct(editingProduct.id, { slug: sanitizeSlug(e.target.value) })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Category</label>
                      <input
                        value={editingProduct.category}
                        onChange={(e) => updateProduct(editingProduct.id, { category: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {isPro && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>
                          Pinterest Board
                        </label>
                        <input
                          value={editingProduct.boardName || ''}
                          onChange={(e) =>
                            updateProduct(editingProduct.id, { boardName: e.target.value })
                          }
                          placeholder="e.g. Minimal Desk Setup"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>
                          Deal / Pin Badge
                        </label>
                        <input
                          value={editingProduct.badge || ''}
                          onChange={(e) => updateProduct(editingProduct.id, { badge: e.target.value })}
                          placeholder="e.g. Viral on Pinterest"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>
                      Image URL or Upload
                    </label>
                    <div className="flex gap-2">
                      <input
                        value={editingProduct.imageUrl}
                        onChange={(e) =>
                          updateProduct(editingProduct.id, {
                            imageUrl: e.target.value,
                            galleryUrls: [e.target.value],
                          })
                        }
                        placeholder="https://..."
                        className={inputClass}
                      />
                      <label className="shrink-0 px-3 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer flex items-center">
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleProductImageUpload(editingProduct.id, e.target.files?.[0])
                          }
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>Description</label>
                    <textarea
                      rows={2}
                      value={editingProduct.description}
                      onChange={(e) =>
                        updateProduct(editingProduct.id, { description: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div className="flex items-center gap-4 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingProduct.isPublished}
                        onChange={(e) =>
                          updateProduct(editingProduct.id, { isPublished: e.target.checked })
                        }
                      />
                      <span>Published</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingProduct.isFeatured}
                        onChange={(e) =>
                          updateProduct(editingProduct.id, { isFeatured: e.target.checked })
                        }
                      />
                      <span>Featured Hero</span>
                    </label>
                  </div>

                  {/* Per-Country Store Links */}
                  <div className="pt-2 border-t border-slate-200/20 space-y-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider">
                      Amazon Store Links &amp; Stock
                    </p>
                    {PINTEREST_STORE_CODES.map((code) => {
                      const st = PINTEREST_STORES[code];
                      const linkObj = editingProduct.links[code];
                      return (
                        <div
                          key={code}
                          className={`p-2.5 rounded-xl border space-y-2 ${
                            isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200 bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold">
                              {st.flag} {st.amazonName} ({st.currency})
                            </span>
                            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                              <input
                                type="checkbox"
                                checked={linkObj?.inStock ?? true}
                                onChange={(e) =>
                                  updateProduct(editingProduct.id, {
                                    links: {
                                      ...editingProduct.links,
                                      [code]: {
                                        ...linkObj,
                                        countryCode: code,
                                        currency: st.currency,
                                        inStock: e.target.checked,
                                      },
                                    },
                                  })
                                }
                              />
                              <span>In Stock</span>
                            </label>
                          </div>
                          <div className="grid grid-cols-[90px_1fr] gap-2">
                            <input
                              type="number"
                              value={linkObj?.price ?? ''}
                              onChange={(e) =>
                                updateProduct(editingProduct.id, {
                                  links: {
                                    ...editingProduct.links,
                                    [code]: {
                                      ...linkObj,
                                      countryCode: code,
                                      currency: st.currency,
                                      price: e.target.value === '' ? null : Number(e.target.value),
                                    },
                                  },
                                })
                              }
                              placeholder="Price"
                              className={inputClass}
                            />
                            <input
                              type="url"
                              value={linkObj?.url || ''}
                              onChange={(e) =>
                                updateProduct(editingProduct.id, {
                                  links: {
                                    ...editingProduct.links,
                                    [code]: {
                                      ...linkObj,
                                      countryCode: code,
                                      currency: st.currency,
                                      url: e.target.value,
                                    },
                                  },
                                })
                              }
                              placeholder={`https://www.${st.domain}/dp/...`}
                              className={inputClass}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center space-y-2">
                  <span className="material-symbols-outlined text-[36px] opacity-40">edit_note</span>
                  <p className="text-xs font-semibold">Select any product on the left to edit</p>
                  <p className={`text-[11px] ${mutedText}`}>
                    Update product photos, Amazon store links, prices, and stock per country.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= PIN LINKS BUILDER ================= */}
      {subTab === 'pin-links' && (
        <div className="grid lg:grid-cols-2 gap-6 items-start">
          <div className={`${cardClass} space-y-4`}>
            <h3 className="text-sm font-bold">1. Campaign &amp; Product Selection</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>
                  Campaign (utm_campaign)
                </label>
                <input
                  value={campaign}
                  onChange={(e) => setCampaign(sanitizeCampaign(e.target.value))}
                  placeholder="spring-home-finds"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>
                  Content Tag (utm_content)
                </label>
                <input
                  value={utmContent}
                  onChange={(e) => setUtmContent(e.target.value)}
                  placeholder="hero-pin-1"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>
                Storefront Base URL
              </label>
              <input
                value={baseDomain}
                onChange={(e) => setBaseDomain(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <p className={`text-[11px] font-semibold mb-2 ${mutedText}`}>
                {isPro
                  ? `Select products for bulk pin generation (${selectedProductIds.length} selected)`
                  : 'Select a product to generate its Pin Link'}
              </p>
              <div
                className={`max-h-60 overflow-y-auto rounded-xl border divide-y ${
                  isDark ? 'border-slate-800 divide-slate-800' : 'border-slate-200 divide-slate-100'
                }`}
              >
                {siteData.products
                  .filter((p) => p.isPublished)
                  .map((p) => {
                    const checked = selectedProductIds.includes(p.id);
                    return (
                      <label
                        key={p.id}
                        className="flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-slate-500/5"
                      >
                        <input
                          type={isPro ? 'checkbox' : 'radio'}
                          name="pin-product"
                          checked={checked}
                          onChange={() => {
                            if (isPro) {
                              setSelectedProductIds((prev) =>
                                prev.includes(p.id)
                                  ? prev.filter((x) => x !== p.id)
                                  : [...prev, p.id]
                              );
                            } else {
                              setSelectedProductIds([p.id]);
                            }
                          }}
                        />
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="w-8 h-8 rounded-lg object-cover shrink-0"
                        />
                        <span className="text-xs font-semibold truncate">{p.name}</span>
                      </label>
                    );
                  })}
              </div>
            </div>
          </div>

          <div className={`${cardClass} space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold">2. Generated Pinterest Pin Links</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={generatedLinks.length === 0}
                  onClick={() =>
                    copyText(
                      'all',
                      generatedLinks.map((g) => g.url).join('\n')
                    )
                  }
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer disabled:opacity-40 ${
                    isDark
                      ? 'border-slate-700 bg-slate-800 hover:bg-slate-700'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  {copiedKey === 'all' ? 'Copied All ✓' : 'Copy All'}
                </button>
                {isPro && (
                  <button
                    type="button"
                    disabled={generatedLinks.length === 0}
                    onClick={downloadCsv}
                    className="px-3 py-1.5 rounded-lg bg-[#F59E0B] hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-40"
                  >
                    Download CSV
                  </button>
                )}
              </div>
            </div>

            {generatedLinks.length === 0 ? (
              <p className={`text-xs py-8 text-center ${mutedText}`}>
                Select at least one published product to generate tracked Pin URLs.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {generatedLinks.map((row) => (
                  <li
                    key={row.id}
                    className={`p-3 rounded-xl border space-y-2 ${
                      isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold truncate">{row.name}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => copyText(row.id, row.url)}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold cursor-pointer"
                        >
                          {copiedKey === row.id ? 'Copied ✓' : 'Copy'}
                        </button>
                        {isPro && (
                          <button
                            type="button"
                            onClick={() => onSimulateCampaign(cleanCampaign, utmContent)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                            title="Test UTM attribution in storefront & analytics"
                          >
                            Test UTM
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="font-mono text-[11px] break-all opacity-80">{row.url}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* ================= AFFILIATE TAGS & SETTINGS ================= */}
      {subTab === 'settings' && (
        <div className={`${cardClass} max-w-2xl space-y-5`}>
          <div>
            <h3 className="text-sm font-bold">Amazon Associate Affiliate Tags</h3>
            <p className={`text-xs mt-0.5 ${mutedText}`}>
              Automatically appended as <code>?tag=your-tag</code> on every Amazon Buy button.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {PINTEREST_STORE_CODES.map((code) => {
              const st = PINTEREST_STORES[code];
              return (
                <div key={code}>
                  <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>
                    {st.flag} {st.amazonName} Tag
                  </label>
                  <input
                    value={siteData.affiliateTags[code] || ''}
                    onChange={(e) =>
                      onUpdateSiteData({
                        ...siteData,
                        affiliateTags: {
                          ...siteData.affiliateTags,
                          [code]: e.target.value,
                        },
                      })
                    }
                    placeholder={`e.g. yourtag-${code.toLowerCase()}-20`}
                    className={inputClass}
                  />
                </div>
              );
            })}
          </div>
          <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200/20">
            <div>
              <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>
                Contact Email
              </label>
              <input
                value={siteData.contactEmail}
                onChange={(e) =>
                  onUpdateSiteData({ ...siteData, contactEmail: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={`block text-[11px] font-semibold mb-1 ${mutedText}`}>
                Affiliate Disclosure
              </label>
              <input
                value={siteData.disclosureText}
                onChange={(e) =>
                  onUpdateSiteData({ ...siteData, disclosureText: e.target.value })
                }
                className={inputClass}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
