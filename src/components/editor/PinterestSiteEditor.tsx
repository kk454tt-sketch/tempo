import React, { useState, useEffect } from 'react';
import {
  PinterestProduct,
  PinterestSiteData,
  PinterestStoreCode,
} from '@/types/event';
import {
  PINTEREST_ALL_COUNTRIES,
  PINTEREST_STORE_CODES,
  PINTEREST_STORES,
  PRODUCT_ARTWORK,
  buildBlankPinterestProduct,
  sanitizeSlug,
} from '@/templates/components/pinterestDefaults';

interface PinterestSiteEditorProps {
  templateId: string;
  pinterestData: PinterestSiteData;
  onChange: (next: PinterestSiteData) => void;
  onToast: (msg: string) => void;
  searchQuery?: string;
  onClearSearch?: () => void;
}

export const PinterestSiteEditor: React.FC<PinterestSiteEditorProps> = ({
  templateId,
  pinterestData,
  onChange,
  onToast,
  searchQuery = '',
  onClearSearch,
}) => {
  const isPro = templateId === 'pinterest-affiliate-pro' || pinterestData.variant === 'pro';

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    storefront: true,
    appearance: false,
    catalog: false,
    affiliate: false,
    categories: false,
  });
  const [expandedProductId, setExpandedProductId] = useState<string | null>(
    pinterestData.products[0]?.id || null
  );
  const [newCategoryName, setNewCategoryName] = useState('');

  useEffect(() => {
    setOpenSections({
      storefront: true,
      appearance: false,
      catalog: false,
      affiliate: false,
      categories: false,
    });
  }, [templateId]);

  const toggle = (key: string) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const patchRoot = (patch: Partial<PinterestSiteData>) => {
    onChange({ ...pinterestData, ...patch });
  };

  const updateProduct = (id: string, patch: Partial<PinterestProduct>) => {
    onChange({
      ...pinterestData,
      products: pinterestData.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const handleAddProduct = () => {
    const item = buildBlankPinterestProduct(pinterestData.products.length + 1);
    onChange({
      ...pinterestData,
      products: [item, ...pinterestData.products],
    });
    setExpandedProductId(item.id);
    setOpenSections((prev) => ({ ...prev, catalog: true }));
    onToast('Added new product to your Pinterest catalog!');
  };

  const handleDeleteProduct = (id: string) => {
    onChange({
      ...pinterestData,
      products: pinterestData.products.filter((p) => p.id !== id),
    });
    if (expandedProductId === id) setExpandedProductId(null);
    onToast('Product removed.');
  };

  const handleUploadProductImage = (productId: string, file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onToast('Please choose a valid PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      onToast('Image must be under 6MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      if (result) {
        updateProduct(productId, {
          imageUrl: result,
          galleryUrls: [result],
        });
        onToast('Product image updated & live synced!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddCategory = () => {
    const clean = newCategoryName.trim();
    if (!clean) return;
    if (pinterestData.categories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      onToast('Category already exists.');
      return;
    }
    patchRoot({ categories: [...pinterestData.categories, clean] });
    setNewCategoryName('');
    onToast(`Added category "${clean}"`);
  };

  const inputCls =
    'w-full min-w-0 text-[13px] px-3 py-2 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-zinc-900 transition';

  const q = searchQuery.trim().toLowerCase();
  const isSearching = q.length > 0;

  const matchesSection = (keywords: string) => !isSearching || keywords.includes(q);

  const showStorefront = matchesSection(
    'storefront hero copy brand name pinterest handle pill badge headline subtitle primary secondary cta button notice announcement'
  );
  const showAppearance = matchesSection(
    'design store sections country theme obsidian editorial light layout masonry grid accent color country shop how it works saved board deal badges'
  );
  const showCatalog =
    matchesSection('product catalog price amazon link image upload description slug category') ||
    pinterestData.products.some(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
    );
  const showAffiliate = matchesSection(
    'affiliate tags legal associate us in br mx id email about disclosure contact'
  );
  const showCategories =
    matchesSection('storefront categories pill tag filter') ||
    pinterestData.categories.some((c) => c.toLowerCase().includes(q));

  const storefrontFieldCount = isPro ? 8 : 7;
  const appearanceFieldCount = isPro ? 8 : 4;
  const affiliateFieldCount = 7;

  return (
    <div className="w-full text-zinc-900 font-sans space-y-3 min-w-0">
      {/* 1. Storefront & hero copy */}
      {showStorefront && (
        <div className="bg-white rounded-2xl border border-zinc-200/80 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <button
            type="button"
            onClick={() => toggle('storefront')}
            aria-expanded={isSearching || openSections.storefront}
            className="w-full px-3.5 sm:px-4 py-3 flex items-center justify-between gap-2 text-left bg-white hover:bg-zinc-50/70 transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className="w-7 h-7 rounded-lg bg-zinc-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                1
              </span>
              <span className="text-[13.5px] font-semibold text-zinc-900 truncate">
                Storefront &amp; hero copy
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[11px] font-medium whitespace-nowrap">
                {storefrontFieldCount} fields
              </span>
              <svg
                className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${
                  isSearching || openSections.storefront ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </button>

          {(isSearching || openSections.storefront) && (
            <div className="px-3.5 sm:px-4 pb-4 pt-2 border-t border-zinc-100 space-y-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
                  Storefront brand name
                </label>
                <input
                  type="text"
                  value={pinterestData.brandName}
                  onChange={(e) => patchRoot({ brandName: e.target.value })}
                  className={inputCls}
                />
              </div>

              {isPro && (
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
                    Pinterest handle
                  </label>
                  <input
                    type="text"
                    value={pinterestData.pinterestHandle || ''}
                    onChange={(e) => patchRoot({ pinterestHandle: e.target.value })}
                    placeholder="@yourhandle"
                    className={inputCls}
                  />
                </div>
              )}

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
                  Hero pill badge
                </label>
                <input
                  type="text"
                  value={pinterestData.heroBadge}
                  onChange={(e) => patchRoot({ heroBadge: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
                  Hero headline
                </label>
                <input
                  type="text"
                  value={pinterestData.heroTitle}
                  onChange={(e) => patchRoot({ heroTitle: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
                  Hero subtitle
                </label>
                <textarea
                  rows={2}
                  value={pinterestData.heroSubtitle}
                  onChange={(e) => patchRoot({ heroSubtitle: e.target.value })}
                  className={`${inputCls} resize-none`}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
                    Primary CTA
                  </label>
                  <input
                    type="text"
                    value={pinterestData.primaryCtaText}
                    onChange={(e) => patchRoot({ primaryCtaText: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
                    Secondary CTA
                  </label>
                  <input
                    type="text"
                    value={pinterestData.secondaryCtaText}
                    onChange={(e) => patchRoot({ secondaryCtaText: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-100 space-y-2">
                <label className="flex items-center justify-between gap-2 text-xs font-semibold text-zinc-800 cursor-pointer">
                  <span>Show top notice bar</span>
                  <input
                    type="checkbox"
                    checked={pinterestData.announcementEnabled}
                    onChange={(e) => patchRoot({ announcementEnabled: e.target.checked })}
                    className="h-4 w-4 rounded accent-indigo-600 cursor-pointer shrink-0"
                  />
                </label>
                {pinterestData.announcementEnabled && (
                  <input
                    type="text"
                    value={pinterestData.announcementText}
                    onChange={(e) => patchRoot({ announcementText: e.target.value })}
                    className={inputCls}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. Design, store & sections */}
      {showAppearance && (
        <div className="bg-white rounded-2xl border border-zinc-200/80 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <button
            type="button"
            onClick={() => toggle('appearance')}
            aria-expanded={isSearching || openSections.appearance}
            className="w-full px-3.5 sm:px-4 py-3 flex items-center justify-between gap-2 text-left bg-white hover:bg-zinc-50/70 transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className="w-7 h-7 rounded-lg bg-zinc-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <span className="text-[13.5px] font-semibold text-zinc-900 truncate">
                Design, store &amp; sections
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[11px] font-medium whitespace-nowrap">
                {appearanceFieldCount} fields
              </span>
              <svg
                className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${
                  isSearching || openSections.appearance ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </button>

          {(isSearching || openSections.appearance) && (
            <div className="px-3.5 sm:px-4 pb-4 pt-2 border-t border-zinc-100 space-y-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
                  Default visitor country store
                </label>
                <select
                  value={pinterestData.defaultCountry}
                  onChange={(e) =>
                    patchRoot({ defaultCountry: e.target.value as PinterestStoreCode })
                  }
                  className={inputCls}
                >
                  {PINTEREST_ALL_COUNTRIES.map((code) => (
                    <option key={code} value={code}>
                      {PINTEREST_STORES[code].flag} {PINTEREST_STORES[code].name} ({PINTEREST_STORES[code].amazonName})
                    </option>
                  ))}
                </select>
              </div>

              {isPro && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
                      Pro visual theme
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([
                        { id: 'obsidian', label: 'Obsidian' },
                        { id: 'editorial', label: 'Editorial' },
                        { id: 'light', label: 'Light' },
                      ] as const).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => patchRoot({ themeMode: t.id })}
                          className={`min-w-0 py-2 px-2 rounded-xl border text-xs font-semibold cursor-pointer truncate transition ${
                            pinterestData.themeMode === t.id
                              ? 'bg-zinc-900 text-white border-zinc-900'
                              : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
                      Product feed layout
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {([
                        { id: 'masonry', label: 'Masonry' },
                        { id: 'grid', label: 'Uniform grid' },
                      ] as const).map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => patchRoot({ layoutStyle: l.id })}
                          className={`min-w-0 py-2 px-2.5 rounded-xl border text-xs font-semibold cursor-pointer truncate transition ${
                            pinterestData.layoutStyle === l.id
                              ? 'bg-[#E60023] text-white border-[#E60023]'
                              : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                          }`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
                  Brand dot accent
                </label>
                <div className="flex items-center flex-wrap gap-2">
                  {['#E60023', '#F59E0B', '#10B981', '#0F172A', '#6366F1'].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => patchRoot({ accentColor: hex })}
                      className={`w-6 h-6 rounded-full cursor-pointer border-2 transition-transform ${
                        pinterestData.accentColor === hex
                          ? 'border-zinc-900 scale-110'
                          : 'border-white shadow'
                      }`}
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-zinc-100">
                <label className="flex items-center justify-between gap-2 text-xs font-medium text-zinc-800 cursor-pointer">
                  <span>Show &ldquo;Shop by Country&rdquo; section</span>
                  <input
                    type="checkbox"
                    checked={pinterestData.showCountryShop}
                    onChange={(e) => patchRoot({ showCountryShop: e.target.checked })}
                    className="h-4 w-4 rounded accent-indigo-600 cursor-pointer shrink-0"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 text-xs font-medium text-zinc-800 cursor-pointer">
                  <span>Show &ldquo;How It Works&rdquo; section</span>
                  <input
                    type="checkbox"
                    checked={pinterestData.showHowItWorks}
                    onChange={(e) => patchRoot({ showHowItWorks: e.target.checked })}
                    className="h-4 w-4 rounded accent-indigo-600 cursor-pointer shrink-0"
                  />
                </label>
                {isPro && (
                  <>
                    <label className="flex items-center justify-between gap-2 text-xs font-medium text-zinc-800 cursor-pointer">
                      <span>Enable saved board drawer</span>
                      <input
                        type="checkbox"
                        checked={pinterestData.showSavedBoards}
                        onChange={(e) => patchRoot({ showSavedBoards: e.target.checked })}
                        className="h-4 w-4 rounded accent-indigo-600 cursor-pointer shrink-0"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 text-xs font-medium text-zinc-800 cursor-pointer">
                      <span>Show viral / deal badges</span>
                      <input
                        type="checkbox"
                        checked={pinterestData.showDealBadges}
                        onChange={(e) => patchRoot({ showDealBadges: e.target.checked })}
                        className="h-4 w-4 rounded accent-indigo-600 cursor-pointer shrink-0"
                      />
                    </label>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Product catalog */}
      {showCatalog && (
        <div className="bg-white rounded-2xl border border-zinc-200/80 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <button
            type="button"
            onClick={() => toggle('catalog')}
            aria-expanded={isSearching || openSections.catalog}
            className="w-full px-3.5 sm:px-4 py-3 flex items-center justify-between gap-2 text-left bg-white hover:bg-zinc-50/70 transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className="w-7 h-7 rounded-lg bg-zinc-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                3
              </span>
              <span className="text-[13.5px] font-semibold text-zinc-900 truncate">
                Product catalog
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[11px] font-medium whitespace-nowrap">
                {pinterestData.products.length}{' '}
                {pinterestData.products.length === 1 ? 'item' : 'items'}
              </span>
              <svg
                className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${
                  isSearching || openSections.catalog ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </button>

          {(isSearching || openSections.catalog) && (
            <div className="px-3.5 sm:px-4 pb-4 pt-2.5 border-t border-zinc-100 space-y-3">
              <button
                type="button"
                onClick={handleAddProduct}
                className="w-full py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-black text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                <span>Add new product</span>
              </button>

              <div className="space-y-2">
                {pinterestData.products.map((prod) => {
                  const isOpen = expandedProductId === prod.id;
                  return (
                    <div
                      key={prod.id}
                      className="border border-zinc-200 rounded-xl overflow-hidden bg-zinc-50/50"
                    >
                      <div className="p-2.5 flex items-center gap-2.5 bg-white min-w-0">
                        <img
                          src={prod.imageUrl || PRODUCT_ARTWORK.walnutStand}
                          alt={prod.name}
                          className="w-9 h-9 rounded-lg object-cover border border-zinc-200 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-zinc-900 truncate">{prod.name}</p>
                          <p className="text-[11px] text-zinc-500 truncate">
                            {prod.category} · ${prod.links.US?.price ?? '—'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setExpandedProductId(isOpen ? null : prod.id)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-zinc-100 hover:bg-zinc-200 text-zinc-800 cursor-pointer shrink-0"
                        >
                          {isOpen ? 'Close' : 'Edit'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(prod.id)}
                          className="p-1 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                          title="Delete product"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                      </div>

                      {isOpen && (
                        <div className="p-3 border-t border-zinc-200 space-y-2.5 bg-zinc-50/80">
                          <div className="min-w-0">
                            <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                              Product name
                            </label>
                            <input
                              type="text"
                              value={prod.name}
                              onChange={(e) => updateProduct(prod.id, { name: e.target.value })}
                              className={inputCls}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div className="min-w-0">
                              <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                                Slug
                              </label>
                              <input
                                type="text"
                                value={prod.slug}
                                onChange={(e) =>
                                  updateProduct(prod.id, { slug: sanitizeSlug(e.target.value) })
                                }
                                className={inputCls}
                              />
                            </div>
                            <div className="min-w-0">
                              <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                                Category
                              </label>
                              <input
                                type="text"
                                value={prod.category}
                                onChange={(e) => updateProduct(prod.id, { category: e.target.value })}
                                className={inputCls}
                              />
                            </div>
                          </div>

                          {isPro && (
                            <div className="grid grid-cols-2 gap-2">
                              <div className="min-w-0">
                                <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                                  Board name
                                </label>
                                <input
                                  type="text"
                                  value={prod.boardName || ''}
                                  onChange={(e) => updateProduct(prod.id, { boardName: e.target.value })}
                                  className={inputCls}
                                />
                              </div>
                              <div className="min-w-0">
                                <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                                  Pin badge
                                </label>
                                <input
                                  type="text"
                                  value={prod.badge || ''}
                                  onChange={(e) => updateProduct(prod.id, { badge: e.target.value })}
                                  className={inputCls}
                                />
                              </div>
                            </div>
                          )}

                          <div className="min-w-0">
                            <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                              Product image (URL or upload)
                            </label>
                            <div className="flex gap-1.5 min-w-0">
                              <input
                                type="text"
                                value={prod.imageUrl}
                                onChange={(e) =>
                                  updateProduct(prod.id, {
                                    imageUrl: e.target.value,
                                    galleryUrls: [e.target.value],
                                  })
                                }
                                placeholder="https://..."
                                className={inputCls}
                              />
                              <label className="px-3 py-2 rounded-xl bg-zinc-900 text-white text-xs font-semibold cursor-pointer shrink-0 flex items-center">
                                Upload
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) =>
                                    handleUploadProductImage(prod.id, e.target.files?.[0])
                                  }
                                />
                              </label>
                            </div>
                          </div>

                          <div className="min-w-0">
                            <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                              Description
                            </label>
                            <textarea
                              rows={2}
                              value={prod.description}
                              onChange={(e) => updateProduct(prod.id, { description: e.target.value })}
                              className={`${inputCls} resize-none`}
                            />
                          </div>

                          <div className="flex items-center flex-wrap gap-4 pt-1">
                            <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                              <input
                                type="checkbox"
                                checked={prod.isPublished}
                                onChange={(e) =>
                                  updateProduct(prod.id, { isPublished: e.target.checked })
                                }
                                className="h-4 w-4 rounded accent-indigo-600"
                              />
                              <span>Published</span>
                            </label>
                            <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                              <input
                                type="checkbox"
                                checked={prod.isFeatured}
                                onChange={(e) =>
                                  updateProduct(prod.id, { isFeatured: e.target.checked })
                                }
                                className="h-4 w-4 rounded accent-indigo-600"
                              />
                              <span>Featured hero</span>
                            </label>
                          </div>

                          {/* Per-country pricing & links */}
                          <div className="space-y-2 pt-2 border-t border-zinc-200">
                            <span className="block text-[11px] font-semibold text-zinc-500">
                              Amazon prices &amp; links
                            </span>
                            {PINTEREST_STORE_CODES.map((code) => {
                              const st = PINTEREST_STORES[code];
                              const linkObj = prod.links[code];
                              return (
                                <div key={code} className="bg-white border border-zinc-200 rounded-xl p-2.5 space-y-1.5">
                                  <div className="flex items-center justify-between text-xs font-semibold gap-2">
                                    <span>
                                      {st.flag} {code} ({st.currency})
                                    </span>
                                    <label className="inline-flex items-center gap-1.5 text-[11px] font-medium cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={linkObj?.inStock ?? true}
                                        onChange={(e) =>
                                          updateProduct(prod.id, {
                                            links: {
                                              ...prod.links,
                                              [code]: {
                                                ...linkObj,
                                                countryCode: code,
                                                currency: st.currency,
                                                inStock: e.target.checked,
                                              },
                                            },
                                          })
                                        }
                                        className="h-3.5 w-3.5 rounded accent-indigo-600"
                                      />
                                      <span>In stock</span>
                                    </label>
                                  </div>
                                  <div className="grid grid-cols-[76px_minmax(0,1fr)] gap-1.5">
                                    <input
                                      type="number"
                                      value={linkObj?.price ?? ''}
                                      onChange={(e) =>
                                        updateProduct(prod.id, {
                                          links: {
                                            ...prod.links,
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
                                      className={inputCls}
                                    />
                                    <input
                                      type="url"
                                      value={linkObj?.url || ''}
                                      onChange={(e) =>
                                        updateProduct(prod.id, {
                                          links: {
                                            ...prod.links,
                                            [code]: {
                                              ...linkObj,
                                              countryCode: code,
                                              currency: st.currency,
                                              url: e.target.value,
                                            },
                                          },
                                        })
                                      }
                                      placeholder={`https://${st.domain}/dp/...`}
                                      className={inputCls}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Affiliate tags & contact */}
      {showAffiliate && (
        <div className="bg-white rounded-2xl border border-zinc-200/80 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <button
            type="button"
            onClick={() => toggle('affiliate')}
            aria-expanded={isSearching || openSections.affiliate}
            className="w-full px-3.5 sm:px-4 py-3 flex items-center justify-between gap-2 text-left bg-white hover:bg-zinc-50/70 transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className="w-7 h-7 rounded-lg bg-zinc-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                4
              </span>
              <span className="text-[13.5px] font-semibold text-zinc-900 truncate">
                Affiliate tags &amp; contact
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[11px] font-medium whitespace-nowrap">
                {affiliateFieldCount} fields
              </span>
              <svg
                className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${
                  isSearching || openSections.affiliate ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </button>

          {(isSearching || openSections.affiliate) && (
            <div className="px-3.5 sm:px-4 pb-4 pt-2 border-t border-zinc-100 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                {PINTEREST_STORE_CODES.map((code) => (
                  <div key={code} className="min-w-0">
                    <label className="block text-[11px] font-semibold text-zinc-700 mb-1">
                      {PINTEREST_STORES[code].flag} {code} tag
                    </label>
                    <input
                      type="text"
                      value={pinterestData.affiliateTags[code] || ''}
                      onChange={(e) =>
                        patchRoot({
                          affiliateTags: {
                            ...pinterestData.affiliateTags,
                            [code]: e.target.value,
                          },
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
                  Contact email
                </label>
                <input
                  type="email"
                  value={pinterestData.contactEmail}
                  onChange={(e) => patchRoot({ contactEmail: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
                  About text
                </label>
                <textarea
                  rows={2}
                  value={pinterestData.aboutText}
                  onChange={(e) => patchRoot({ aboutText: e.target.value })}
                  className={`${inputCls} resize-none`}
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
                  Affiliate disclosure
                </label>
                <textarea
                  rows={2}
                  value={pinterestData.disclosureText}
                  onChange={(e) => patchRoot({ disclosureText: e.target.value })}
                  className={`${inputCls} resize-none`}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. Storefront categories */}
      {showCategories && (
        <div className="bg-white rounded-2xl border border-zinc-200/80 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <button
            type="button"
            onClick={() => toggle('categories')}
            aria-expanded={isSearching || openSections.categories}
            className="w-full px-3.5 sm:px-4 py-3 flex items-center justify-between gap-2 text-left bg-white hover:bg-zinc-50/70 transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className="w-7 h-7 rounded-lg bg-zinc-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                5
              </span>
              <span className="text-[13.5px] font-semibold text-zinc-900 truncate">
                Storefront categories
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[11px] font-medium whitespace-nowrap">
                {pinterestData.categories.length}{' '}
                {pinterestData.categories.length === 1 ? 'pill' : 'pills'}
              </span>
              <svg
                className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${
                  isSearching || openSections.categories ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </button>

          {(isSearching || openSections.categories) && (
            <div className="px-3.5 sm:px-4 pb-4 pt-2.5 border-t border-zinc-100 space-y-2.5">
              <div className="flex gap-2 min-w-0">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCategory();
                    }
                  }}
                  placeholder="New category..."
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={handleAddCategory}
                  className="px-3.5 py-2 rounded-xl bg-zinc-900 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {pinterestData.categories.map((cat) => (
                  <span
                    key={cat}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-800 text-xs font-medium"
                  >
                    <span>{cat}</span>
                    <button
                      type="button"
                      onClick={() =>
                        patchRoot({
                          categories: pinterestData.categories.filter((c) => c !== cat),
                        })
                      }
                      className="text-zinc-400 hover:text-rose-600 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty search fallback */}
      {isSearching &&
        !showStorefront &&
        !showAppearance &&
        !showCatalog &&
        !showAffiliate &&
        !showCategories && (
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 text-center space-y-2">
            <p className="text-xs font-semibold text-zinc-800">
              No fields match &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="text-[11px] text-zinc-500">
              Try searching for headline, product, category, or tag.
            </p>
            {onClearSearch && (
              <button
                type="button"
                onClick={onClearSearch}
                className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-xs font-semibold text-zinc-800 cursor-pointer transition"
              >
                Clear search
              </button>
            )}
          </div>
        )}
    </div>
  );
};
