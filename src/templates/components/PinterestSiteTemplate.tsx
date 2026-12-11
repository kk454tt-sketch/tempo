import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  PinterestProduct,
  PinterestSiteData,
  PinterestStoreCode,
} from '@/types/event';
import { TemplateProps } from '@/types/template';
import {
  DEFAULT_PINTEREST_FREE_DATA,
  DEFAULT_PINTEREST_PRO_DATA,
  PINTEREST_ALL_COUNTRIES,
  PINTEREST_STORES,
  PRODUCT_ARTWORK,
  appendAmazonAffiliateTag,
  buildPinterestSaveIntentUrl,
  formatPinterestPrice,
  resolveProductLinkForCountry,
} from './pinterestDefaults';
import {
  CountrySelectorModal,
  FooterInfoModal,
  ProductDetailModal,
  SavedBoardModal,
} from './pinterest/PinterestModals';
import { PinterestAdminView } from './pinterest/PinterestAdminView';

interface InlineEditableProps {
  value: string;
  enabled: boolean;
  onCommit: (next: string) => void;
  className?: string;
  as?: 'span' | 'h1' | 'p';
}

const InlineEditable: React.FC<InlineEditableProps> = ({
  value,
  enabled,
  onCommit,
  className = '',
  as = 'span',
}) => {
  const Tag = as;
  if (!enabled) {
    return <Tag className={className}>{value}</Tag>;
  }
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      title="Click to edit text"
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        const next = (e.currentTarget.textContent || '').trim();
        if (next && next !== value) {
          onCommit(next);
        }
      }}
      className={`${className} cursor-text rounded outline-none transition-all hover:outline-dashed hover:outline-1 hover:outline-emerald-500 focus:outline-2 focus:outline-emerald-500 focus:bg-emerald-500/10`}
    >
      {value}
    </Tag>
  );
};

interface CoreProps extends TemplateProps {
  variant: 'basic' | 'pro';
}

const PinterestStorefrontExperience: React.FC<CoreProps> = ({
  data,
  isLivePreview = false,
  onPinterestDataChange,
  variant,
}) => {
  const defaultSeed =
    variant === 'pro' ? DEFAULT_PINTEREST_PRO_DATA : DEFAULT_PINTEREST_FREE_DATA;

  const mergedInitial = useMemo<PinterestSiteData>(() => {
    const incoming = data?.pinterestData;
    const dt = data?.portfolioData?.defaultTexts || {};
    const base = incoming ? { ...defaultSeed, ...incoming } : { ...defaultSeed };

    return {
      ...base,
      variant,
      brandName:
        dt.brandName ||
        incoming?.brandName ||
        (data?.title && data.title !== 'Untitled Event' ? data.title : base.brandName),
      heroBadge: dt.heroBadge || base.heroBadge,
      heroTitle: dt.heroTitle || base.heroTitle,
      heroSubtitle:
        dt.heroSubtitle ||
        incoming?.heroSubtitle ||
        (data?.tagline && !data.tagline.includes('Full-stack') ? data.tagline : base.heroSubtitle),
      primaryCtaText: dt.primaryCtaText || base.primaryCtaText,
      secondaryCtaText: dt.secondaryCtaText || base.secondaryCtaText,
      announcementText: dt.announcementText || base.announcementText,
      aboutText: dt.aboutText || base.aboutText,
      contactEmail: dt.contactEmail || base.contactEmail,
      disclosureText: dt.disclosureText || base.disclosureText,
      products:
        incoming?.products && incoming.products.length > 0
          ? incoming.products
          : base.products,
      categories:
        incoming?.categories && incoming.categories.length > 0
          ? incoming.categories
          : base.categories,
      affiliateTags: {
        ...base.affiliateTags,
        ...(incoming?.affiliateTags || {}),
      },
    };
  }, [data, defaultSeed, variant]);

  const [localSiteData, setLocalSiteData] = useState<PinterestSiteData>(mergedInitial);

  useEffect(() => {
    setLocalSiteData(mergedInitial);
  }, [mergedInitial]);

  const updateSiteData = (next: PinterestSiteData) => {
    setLocalSiteData(next);
    if (onPinterestDataChange) {
      onPinterestDataChange(next);
    }
  };

  const commitInlineText = (key: keyof PinterestSiteData, val: string) => {
    const next = { ...localSiteData, [key]: val };
    updateSiteData(next);
    if (typeof window !== 'undefined' && isLivePreview) {
      try {
        window.postMessage({ type: 'TEMPO_CANVAS_INLINE_EDIT', key, value: val }, '*');
      } catch {
        // ignore
      }
    }
  };

  const isPro = variant === 'pro';
  const [country, setCountry] = useState<PinterestStoreCode>(localSiteData.defaultCountry || 'US');
  const [bannerVisible, setBannerVisible] = useState(true);
  const [viewMode, setViewMode] = useState<'storefront' | 'admin'>('storefront');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [activeBoard, setActiveBoard] = useState<string>('All');
  const [layoutStyle, setLayoutStyle] = useState<'grid' | 'masonry'>(
    localSiteData.layoutStyle || (isPro ? 'masonry' : 'grid')
  );
  const [themeMode, setThemeMode] = useState<'light' | 'obsidian' | 'editorial'>(
    localSiteData.themeMode || (isPro ? 'obsidian' : 'light')
  );

  const [selectedProduct, setSelectedProduct] = useState<PinterestProduct | null>(null);
  const [isCountryModalOpen, setIsCountryModalOpen] = useState(false);
  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState(false);
  const [footerModal, setFooterModal] = useState<'about' | 'contact' | 'privacy' | null>(null);

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(`affhub_saved_${variant}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Live session analytics tracking
  const [sessionViews, setSessionViews] = useState<number>(isPro ? 12 : 4);
  const [sessionClicks, setSessionClicks] = useState<number>(isPro ? 3 : 1);
  const [countryClicks, setCountryClicks] = useState<Record<PinterestStoreCode, number>>({
    US: 0,
    IN: 0,
    BR: 0,
    MX: 0,
    ID: 0,
  });
  const [activeCampaign, setActiveCampaign] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const productsSectionRef = useRef<HTMLElement>(null);
  const howItWorksRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (localSiteData.defaultCountry) {
      setCountry(localSiteData.defaultCountry);
    }
  }, [localSiteData.defaultCountry]);

  useEffect(() => {
    setThemeMode(localSiteData.themeMode || (isPro ? 'obsidian' : 'light'));
  }, [localSiteData.themeMode, isPro]);

  useEffect(() => {
    setLayoutStyle(localSiteData.layoutStyle || (isPro ? 'masonry' : 'grid'));
  }, [localSiteData.layoutStyle, isPro]);

  const showNotice = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const toggleSaveProduct = (id: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(`affhub_saved_${variant}`, JSON.stringify(next));
      } catch {
        // ignore
      }
      showNotice(exists ? 'Removed from Saved Board' : '📌 Saved to your Board!');
      return next;
    });
  };

  const isDark = themeMode === 'obsidian';
  const isEditorial = themeMode === 'editorial';

  const publishedProducts = useMemo(
    () => localSiteData.products.filter((p) => p.isPublished),
    [localSiteData.products]
  );

  const featuredProduct = useMemo(
    () => publishedProducts.find((p) => p.isFeatured) || publishedProducts[0] || null,
    [publishedProducts]
  );

  const availableCategories = useMemo(() => {
    const set = new Set<string>(localSiteData.categories);
    publishedProducts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['All', ...Array.from(set)];
  }, [localSiteData.categories, publishedProducts]);

  const availableBoards = useMemo(() => {
    const counts = new Map<string, number>();
    publishedProducts.forEach((p) => {
      if (p.boardName) {
        counts.set(p.boardName, (counts.get(p.boardName) || 0) + 1);
      }
    });
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [publishedProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedProducts.filter((p) => {
      const catOk = activeCategory === 'All' || p.category === activeCategory;
      const boardOk = !isPro || activeBoard === 'All' || p.boardName === activeBoard;
      const searchOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.boardName || '').toLowerCase().includes(q);
      return catOk && boardOk && searchOk;
    });
  }, [publishedProducts, activeCategory, activeBoard, searchQuery, isPro]);

  const savedProducts = useMemo(
    () => publishedProducts.filter((p) => savedIds.includes(p.id)),
    [publishedProducts, savedIds]
  );

  const storeInfo = PINTEREST_STORES[country];

  const handleOpenProduct = (product: PinterestProduct) => {
    setSelectedProduct(product);
    setSessionViews((v) => v + 1);
  };

  const handleBuyAction = (
    product: PinterestProduct,
    storeCode: 'US' | 'IN' | 'BR' | 'MX',
    affiliateUrl: string
  ) => {
    setSessionClicks((c) => c + 1);
    setCountryClicks((prev) => ({ ...prev, [storeCode]: (prev[storeCode] || 0) + 1 }));
    showNotice(`Tracked /go/${product.slug}?store=${storeCode} → Opening ${PINTEREST_STORES[storeCode].amazonName}`);
    if (typeof window !== 'undefined') {
      window.open(affiliateUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const scrollToProducts = () => {
    setViewMode('storefront');
    setTimeout(() => {
      productsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const scrollToHowItWorks = () => {
    if (isPro) {
      setViewMode('admin');
      return;
    }
    setViewMode('storefront');
    setTimeout(() => {
      howItWorksRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const themeBg = isDark
    ? 'bg-[#090D16] text-white'
    : isEditorial
    ? 'bg-[#FAF6F0] text-[#1C1917]'
    : 'bg-[#F8FAFC] text-[#0F172A]';

  const headerBg = isDark
    ? 'bg-[#090D16]/85 border-slate-800 text-white'
    : isEditorial
    ? 'bg-[#FAF6F0]/90 border-[#E7E0D6] text-[#1C1917]'
    : 'bg-white/90 border-slate-200 text-[#0F172A]';

  const cardSurface = isDark
    ? 'bg-slate-900/90 border-slate-800 text-white'
    : isEditorial
    ? 'bg-white border-[#E7E0D6] text-[#1C1917]'
    : 'bg-white border-slate-200 text-[#0F172A]';

  const mutedText = isDark
    ? 'text-slate-400'
    : isEditorial
    ? 'text-[#57534E]'
    : 'text-slate-600';

  return (
    <div
      ref={rootRef}
      className={`w-full h-full min-h-full overflow-y-auto font-sans antialiased selection:bg-[#F59E0B] selection:text-slate-950 ${themeBg}`}
    >
      {/* Top Country / Campaign Announcement Banner */}
      {localSiteData.announcementEnabled && bannerVisible && (
        <div
          className={`relative px-10 py-2 text-center text-xs font-medium border-b ${
            isPro
              ? 'bg-gradient-to-r from-[#E60023]/15 via-[#F59E0B]/15 to-emerald-500/15 border-amber-500/25'
              : isDark
              ? 'bg-amber-500/10 border-slate-800 text-amber-200'
              : 'bg-amber-500/10 border-amber-200/70 text-[#0F172A]'
          }`}
        >
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center gap-2">
            <span>
              {storeInfo.flag}{' '}
              <strong>
                {country === 'ID'
                  ? 'Showing Amazon US for Indonesia'
                  : `Showing ${storeInfo.amazonName}`}
              </strong>
              {' · '}
              <InlineEditable
                value={localSiteData.announcementText}
                enabled={isLivePreview}
                onCommit={(val) => commitInlineText('announcementText', val)}
              />
            </span>
            <button
              type="button"
              onClick={() => setIsCountryModalOpen(true)}
              className="underline font-bold hover:opacity-80 cursor-pointer"
            >
              Change country
            </button>
          </div>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss banner"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Sticky Header */}
      <header className={`sticky top-0 z-30 backdrop-blur-md border-b ${headerBg}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setViewMode('storefront')}
              className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
            >
              <span
                className="w-3.5 h-3.5 rounded-full shrink-0 shadow-sm"
                style={{ backgroundColor: localSiteData.accentColor || '#E60023' }}
              />
              <InlineEditable
                value={localSiteData.brandName}
                enabled={isLivePreview}
                onCommit={(val) => commitInlineText('brandName', val)}
                className="font-extrabold text-base sm:text-lg tracking-tight truncate"
              />
            </button>

            {isPro && (
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-gradient-to-r from-[#E60023] to-[#F59E0B] text-white text-[10px] font-extrabold uppercase tracking-wider shrink-0">
                PRO
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Country Chip */}
            <button
              type="button"
              onClick={() => setIsCountryModalOpen(true)}
              className={`h-9 px-2.5 rounded-full border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                isDark
                  ? 'border-slate-700 bg-slate-900 hover:border-slate-500 text-white'
                  : 'border-slate-200 bg-white hover:border-slate-400 text-slate-900'
              }`}
              title="Switch Amazon Country Store"
            >
              <span>{storeInfo.flag}</span>
              <span>{country}</span>
              <span className="material-symbols-outlined text-[15px] opacity-60">expand_more</span>
            </button>

            {/* Pro Theme Switcher */}
            {isPro && (
              <button
                type="button"
                onClick={() => {
                  const order: Array<'obsidian' | 'editorial' | 'light'> = [
                    'obsidian',
                    'editorial',
                    'light',
                  ];
                  const next = order[(order.indexOf(themeMode) + 1) % order.length];
                  setThemeMode(next);
                  updateSiteData({ ...localSiteData, themeMode: next });
                }}
                className={`hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer ${
                  isDark
                    ? 'border-slate-700 bg-slate-900 text-amber-400 hover:border-slate-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                }`}
                title={`Theme: ${themeMode} (Click to switch)`}
              >
                <span className="material-symbols-outlined text-[17px]">
                  {isDark ? 'dark_mode' : isEditorial ? 'auto_stories' : 'light_mode'}
                </span>
              </button>
            )}

            {/* Pro Saved Board Drawer Button */}
            {isPro && localSiteData.showSavedBoards && (
              <button
                type="button"
                onClick={() => setIsSavedDrawerOpen(true)}
                className={`relative h-9 px-3 rounded-full border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  isDark
                    ? 'border-slate-700 bg-slate-900 hover:border-rose-500 text-white'
                    : 'border-slate-200 bg-white hover:border-rose-400 text-slate-900'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] text-[#E60023]">bookmark</span>
                <span className="hidden sm:inline">Board</span>
                <span className="px-1.5 py-0.5 rounded-full bg-[#E60023] text-white text-[10px] leading-none">
                  {savedProducts.length}
                </span>
              </button>
            )}

            {/* Storefront / Admin View Toggle */}
            <div
              className={`flex items-center p-0.5 rounded-xl border ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'
              }`}
            >
              <button
                type="button"
                onClick={() => setViewMode('storefront')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  viewMode === 'storefront'
                    ? isDark
                      ? 'bg-white text-slate-950'
                      : 'bg-slate-900 text-white'
                    : mutedText
                }`}
              >
                Storefront
              </button>
              <button
                type="button"
                onClick={() => setViewMode('admin')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  viewMode === 'admin'
                    ? 'bg-[#F59E0B] text-slate-950'
                    : mutedText
                }`}
              >
                {isPro ? 'Admin & Analytics' : 'Admin & Pins'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      {viewMode === 'admin' ? (
        <PinterestAdminView
          siteData={localSiteData}
          isPro={isPro}
          isDark={isDark}
          sessionClicks={sessionClicks}
          sessionViews={sessionViews}
          countryClicks={countryClicks}
          activeCampaign={activeCampaign}
          onUpdateSiteData={updateSiteData}
          onSimulateCampaign={(camp) => {
            setActiveCampaign(camp);
            setSessionViews((v) => v + 1);
            setViewMode('storefront');
            showNotice(`Simulating Pinterest UTM visit: utm_campaign=${camp}`);
          }}
          onNotify={showNotice}
        />
      ) : (
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
          {/* HERO SECTION */}
          {isPro ? (
            /* PRO BENTO HERO */
            <section
              className={`relative rounded-3xl border p-6 sm:p-10 overflow-hidden ${
                isDark
                  ? 'bg-gradient-to-br from-slate-900 via-[#101828] to-[#1a0b12] border-slate-800 shadow-2xl'
                  : isEditorial
                  ? 'bg-gradient-to-br from-white via-[#FAF6F0] to-[#FEF3C7]/40 border-[#E7E0D6] shadow-xl'
                  : 'bg-gradient-to-br from-white via-slate-50 to-rose-50/60 border-slate-200 shadow-xl'
              }`}
            >
              {isDark && (
                <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#E60023]/20 blur-3xl" />
              )}
              <div className="relative grid lg:grid-cols-[1.25fr_0.95fr] gap-8 items-center">
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E60023] text-white text-[11px] font-extrabold uppercase tracking-wider shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      <InlineEditable
                        value={localSiteData.heroBadge}
                        enabled={isLivePreview}
                        onCommit={(val) => commitInlineText('heroBadge', val)}
                      />
                    </span>
                    {localSiteData.pinterestHandle && (
                      <span
                        className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-full border ${
                          isDark
                            ? 'border-slate-700 bg-slate-800/70 text-slate-300'
                            : 'border-slate-200 bg-white/80 text-slate-700'
                        }`}
                      >
                        {localSiteData.pinterestHandle}
                      </span>
                    )}
                  </div>

                  <InlineEditable
                    as="h1"
                    value={localSiteData.heroTitle}
                    enabled={isLivePreview}
                    onCommit={(val) => commitInlineText('heroTitle', val)}
                    className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08]"
                  />

                  <InlineEditable
                    as="p"
                    value={localSiteData.heroSubtitle}
                    enabled={isLivePreview}
                    onCommit={(val) => commitInlineText('heroSubtitle', val)}
                    className={`text-sm sm:text-base max-w-xl leading-relaxed ${mutedText}`}
                  />

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={scrollToProducts}
                      className="h-12 px-6 rounded-2xl bg-[#F59E0B] hover:bg-amber-400 text-slate-950 font-extrabold text-sm shadow-lg shadow-amber-500/25 flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
                    >
                      <span>{localSiteData.primaryCtaText}</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_downward</span>
                    </button>
                    <button
                      type="button"
                      onClick={scrollToHowItWorks}
                      className={`h-12 px-5 rounded-2xl border font-bold text-sm flex items-center gap-2 cursor-pointer transition-colors ${
                        isDark
                          ? 'border-slate-700 bg-slate-800/80 hover:bg-slate-800 text-white'
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-900'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px] text-amber-500">monitoring</span>
                      <span>{localSiteData.secondaryCtaText}</span>
                    </button>
                  </div>

                  {/* Pro Mini Trust Metrics */}
                  <div className="grid grid-cols-3 gap-3 pt-2 max-w-md">
                    <div
                      className={`rounded-2xl border px-3 py-2.5 ${
                        isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200/80 bg-white/80'
                      }`}
                    >
                      <p className="text-base font-black">{publishedProducts.length}+</p>
                      <p className={`text-[10px] font-semibold uppercase tracking-wider ${mutedText}`}>
                        Curated Pins
                      </p>
                    </div>
                    <div
                      className={`rounded-2xl border px-3 py-2.5 ${
                        isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200/80 bg-white/80'
                      }`}
                    >
                      <p className="text-base font-black text-amber-500">4 Stores</p>
                      <p className={`text-[10px] font-semibold uppercase tracking-wider ${mutedText}`}>
                        US · IN · BR · MX
                      </p>
                    </div>
                    <div
                      className={`rounded-2xl border px-3 py-2.5 ${
                        isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200/80 bg-white/80'
                      }`}
                    >
                      <p className="text-base font-black text-emerald-500">{sessionClicks}</p>
                      <p className={`text-[10px] font-semibold uppercase tracking-wider ${mutedText}`}>
                        Live Clicks
                      </p>
                    </div>
                  </div>
                </div>

                {/* Pro Hero Featured Spotlight Card */}
                {featuredProduct && (() => {
                  const resolved = resolveProductLinkForCountry(featuredProduct, country);
                  const fPrice = formatPinterestPrice(resolved.link.price, resolved.link.currency);
                  const fUrl = appendAmazonAffiliateTag(
                    resolved.link.url,
                    localSiteData.affiliateTags[resolved.storeCode]
                  );
                  return (
                    <div
                      className={`group rounded-3xl border p-4 shadow-2xl transition-transform hover:-translate-y-1 ${cardSurface}`}
                    >
                      <div
                        className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 cursor-pointer"
                        onClick={() => handleOpenProduct(featuredProduct)}
                      >
                        <img
                          src={featuredProduct.imageUrl || PRODUCT_ARTWORK.sunsetLamp}
                          alt={featuredProduct.name}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = PRODUCT_ARTWORK.sunsetLamp;
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-full bg-[#E60023] text-white text-[10px] font-extrabold uppercase tracking-wider shadow">
                            Pin of the Day
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              resolved.link.inStock
                                ? 'bg-emerald-500 text-white'
                                : 'bg-slate-700 text-slate-200'
                            }`}
                          >
                            {resolved.link.inStock ? 'IN STOCK' : 'OUT OF STOCK'}
                          </span>
                        </div>
                        {fPrice && (
                          <div className="absolute bottom-3 left-3 px-3.5 py-1.5 rounded-full bg-white text-slate-950 font-black text-sm shadow-lg">
                            {fPrice} · {PINTEREST_STORES[resolved.storeCode].flag}
                          </div>
                        )}
                      </div>
                      <div className="pt-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>
                              {featuredProduct.category}
                            </p>
                            <h3
                              className="font-extrabold text-base truncate cursor-pointer hover:underline"
                              onClick={() => handleOpenProduct(featuredProduct)}
                            >
                              {featuredProduct.name}
                            </h3>
                          </div>
                          {featuredProduct.rating && (
                            <span className="text-xs font-bold text-amber-500 shrink-0">
                              ★ {featuredProduct.rating.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleBuyAction(featuredProduct, resolved.storeCode, fUrl)}
                            className="h-10 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <span>Buy on Amazon</span>
                            <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenProduct(featuredProduct)}
                            className={`h-10 rounded-xl border text-xs font-bold cursor-pointer ${
                              isDark
                                ? 'border-slate-700 bg-slate-800 hover:bg-slate-700'
                                : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                            }`}
                          >
                            Compare Stores
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </section>
          ) : (
            /* FREE BASIC HERO (Matching clean AffHub Starter design) */
            <section className={`rounded-3xl border p-6 sm:p-10 ${cardSurface}`}>
              <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-center">
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-[#E60023] text-xs font-bold uppercase tracking-wide">
                    <span className="w-2 h-2 rounded-full bg-[#E60023]" />
                    <InlineEditable
                      value={localSiteData.heroBadge}
                      enabled={isLivePreview}
                      onCommit={(val) => commitInlineText('heroBadge', val)}
                    />
                  </span>

                  <InlineEditable
                    as="h1"
                    value={localSiteData.heroTitle}
                    enabled={isLivePreview}
                    onCommit={(val) => commitInlineText('heroTitle', val)}
                    className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight"
                  />

                  <InlineEditable
                    as="p"
                    value={localSiteData.heroSubtitle}
                    enabled={isLivePreview}
                    onCommit={(val) => commitInlineText('heroSubtitle', val)}
                    className={`text-sm sm:text-base max-w-xl leading-relaxed ${mutedText}`}
                  />

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={scrollToProducts}
                      className="h-11 px-5 rounded-2xl bg-[#F59E0B] hover:bg-amber-400 text-[#0F172A] text-sm font-bold shadow-sm cursor-pointer transition-all"
                    >
                      {localSiteData.primaryCtaText}
                    </button>
                    <button
                      type="button"
                      onClick={scrollToHowItWorks}
                      className="h-11 px-5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold cursor-pointer transition-colors"
                    >
                      {localSiteData.secondaryCtaText}
                    </button>
                  </div>
                </div>

                {featuredProduct && (() => {
                  const resolved = resolveProductLinkForCountry(featuredProduct, country);
                  const fPrice = formatPinterestPrice(resolved.link.price, resolved.link.currency);
                  return (
                    <button
                      type="button"
                      onClick={() => handleOpenProduct(featuredProduct)}
                      className="group relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 text-left shadow-md cursor-pointer"
                    >
                      <img
                        src={featuredProduct.imageUrl || PRODUCT_ARTWORK.walnutStand}
                        alt={featuredProduct.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span
                        className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          resolved.link.inStock
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {resolved.link.inStock ? 'IN STOCK' : 'OUT OF STOCK'}
                      </span>
                      {fPrice && (
                        <div className="absolute bottom-3 left-3 px-3.5 py-1.5 rounded-full bg-white text-[#0F172A] shadow font-bold text-xs flex items-center gap-2">
                          <span className="text-slate-500 font-medium">{featuredProduct.name}</span>
                          <span>{fPrice}</span>
                        </div>
                      )}
                    </button>
                  );
                })()}
              </div>
            </section>
          )}

          {/* PRO CURATED BOARDS STRIP */}
          {isPro && availableBoards.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E60023]" />
                  <span>Curated Pinterest Boards</span>
                </h2>
                {activeBoard !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setActiveBoard('All')}
                    className="text-xs font-bold text-amber-500 hover:underline cursor-pointer"
                  >
                    Show all boards
                  </button>
                )}
              </div>
              <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setActiveBoard('All')}
                  className={`shrink-0 px-4 py-2 rounded-2xl border text-xs font-bold cursor-pointer transition-all ${
                    activeBoard === 'All'
                      ? 'bg-[#E60023] border-[#E60023] text-white shadow'
                      : isDark
                      ? 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                  }`}
                >
                  All Boards ({publishedProducts.length})
                </button>
                {availableBoards.map((b) => (
                  <button
                    key={b.name}
                    type="button"
                    onClick={() => setActiveBoard(b.name)}
                    className={`shrink-0 px-4 py-2 rounded-2xl border text-xs font-bold cursor-pointer transition-all ${
                      activeBoard === b.name
                        ? 'bg-[#E60023] border-[#E60023] text-white shadow'
                        : isDark
                        ? 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    📌 {b.name} ({b.count})
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* PRODUCT CATALOG SECTION */}
          <section ref={productsSectionRef} id="affhub-products" className="space-y-6 scroll-mt-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  {isPro ? 'Trending Pinterest Discovery Feed' : 'Trending Finds'}
                </h2>
                <p className={`text-xs mt-0.5 ${mutedText}`}>
                  Prices and stock shown for <strong>{storeInfo.amazonName}</strong> ({storeInfo.flag} {country})
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* Live Search */}
                <div className="relative flex-1 sm:w-64">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[17px] opacity-50">
                    search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search curated products..."
                    className={`w-full h-10 pl-9 pr-3 rounded-xl border text-xs focus:outline-none ${
                      isDark
                        ? 'bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus:border-amber-400'
                        : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-amber-500'
                    }`}
                  />
                </div>

                {/* Pro Masonry vs Grid Switcher */}
                {isPro && (
                  <div
                    className={`flex items-center p-0.5 rounded-xl border ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setLayoutStyle('masonry')}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer flex items-center gap-1 ${
                        layoutStyle === 'masonry'
                          ? 'bg-[#E60023] text-white'
                          : mutedText
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">dashboard</span>
                      <span>Masonry</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLayoutStyle('grid')}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer flex items-center gap-1 ${
                        layoutStyle === 'grid'
                          ? 'bg-[#E60023] text-white'
                          : mutedText
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">grid_view</span>
                      <span>Grid</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Category Chips */}
            <div className="flex flex-wrap items-center gap-2">
              {availableCategories.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                      active
                        ? 'bg-[#F59E0B] border-[#F59E0B] text-slate-950 shadow-sm'
                        : isDark
                        ? 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Product Grid or Masonry */}
            {filteredProducts.length === 0 ? (
              <div className={`rounded-2xl border p-12 text-center space-y-2 ${cardSurface}`}>
                <span className="material-symbols-outlined text-[40px] opacity-40">search_off</span>
                <p className="text-sm font-bold">No matching products</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('All');
                    setActiveBoard('All');
                  }}
                  className="mt-2 px-4 py-2 rounded-xl bg-[#F59E0B] text-slate-950 text-xs font-bold cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div
                className={
                  isPro && layoutStyle === 'masonry'
                    ? 'columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-5 space-y-5'
                    : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'
                }
              >
                {filteredProducts.map((item, idx) => {
                  const resolved = resolveProductLinkForCountry(item, country);
                  const priceText = formatPinterestPrice(resolved.link.price, resolved.link.currency);
                  const inStock = resolved.link.inStock;
                  const isSaved = savedIds.includes(item.id);
                  const affiliateUrl = appendAmazonAffiliateTag(
                    resolved.link.url,
                    localSiteData.affiliateTags[resolved.storeCode]
                  );
                  const pinIntentUrl = buildPinterestSaveIntentUrl({
                    pageUrl: typeof window !== 'undefined' ? window.location.href : 'https://affhub.store',
                    imageUrl: item.imageUrl,
                    description: `${item.name} — ${localSiteData.brandName}`,
                  });
                  // Staggered aspect ratio in Pro Masonry mode for authentic Pinterest look
                  const aspectClass =
                    isPro && layoutStyle === 'masonry'
                      ? idx % 3 === 0
                        ? 'aspect-[4/5]'
                        : idx % 3 === 1
                        ? 'aspect-square'
                        : 'aspect-[4/3]'
                      : 'aspect-square';

                  return (
                    <article
                      key={item.id}
                      className={`group break-inside-avoid rounded-2xl border overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col justify-between ${cardSurface}`}
                    >
                      <div>
                        <div
                          className={`relative ${aspectClass} overflow-hidden cursor-pointer ${
                            isDark ? 'bg-slate-800' : 'bg-slate-100'
                          }`}
                          onClick={() => handleOpenProduct(item)}
                        >
                          <img
                            src={item.imageUrl || PRODUCT_ARTWORK.walnutStand}
                            alt={item.name}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = PRODUCT_ARTWORK.walnutStand;
                            }}
                            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                              inStock ? '' : 'opacity-65 grayscale-[35%]'
                            }`}
                          />

                          {/* Top Left Badges */}
                          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                            {isPro && localSiteData.showDealBadges && item.badge && (
                              <span className="px-2 py-0.5 rounded-full bg-[#E60023] text-white text-[10px] font-extrabold shadow">
                                {item.badge}
                              </span>
                            )}
                            {!inStock && (
                              <span className="px-2 py-0.5 rounded-full bg-slate-900/85 text-white text-[10px] font-bold">
                                OUT OF STOCK
                              </span>
                            )}
                          </div>

                          {/* Pro Hover Quick Save / Pin Pill */}
                          {isPro && (
                            <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                              <a
                                href={pinIntentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="px-2.5 py-1 rounded-full bg-[#E60023] hover:bg-rose-600 text-white text-[10px] font-extrabold shadow-md"
                              >
                                Pin
                              </a>
                              {localSiteData.showSavedBoards && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSaveProduct(item.id);
                                  }}
                                  aria-label="Save to Board"
                                  className={`w-7 h-7 rounded-full flex items-center justify-center shadow-md cursor-pointer ${
                                    isSaved
                                      ? 'bg-[#E60023] text-white'
                                      : 'bg-white/95 text-slate-900 hover:bg-white'
                                  }`}
                                >
                                  <span className="material-symbols-outlined text-[15px]">
                                    {isSaved ? 'bookmark' : 'bookmark_border'}
                                  </span>
                                </button>
                              )}
                            </div>
                          )}

                          {/* Bottom Right Quick Open Arrow */}
                          <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-white text-slate-900 shadow-md flex items-center justify-center transition-transform group-hover:scale-110">
                            <span className="material-symbols-outlined text-[16px]">north_east</span>
                          </span>
                        </div>

                        <div className="p-3.5 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${mutedText}`}>
                              {item.category}
                            </span>
                            {isPro && item.rating && (
                              <span className="text-[11px] font-bold text-amber-500">
                                ★ {item.rating.toFixed(1)}
                              </span>
                            )}
                          </div>
                          <h3
                            onClick={() => handleOpenProduct(item)}
                            className="font-bold text-sm leading-snug cursor-pointer hover:underline line-clamp-2"
                          >
                            {item.name}
                          </h3>
                        </div>
                      </div>

                      <div
                        className={`px-3.5 py-3 border-t flex items-center justify-between gap-2 ${
                          isDark ? 'border-slate-800' : 'border-slate-100'
                        }`}
                      >
                        <span
                          className={`font-extrabold text-sm ${
                            !inStock ? 'line-through opacity-50' : ''
                          }`}
                        >
                          {priceText || 'Check Price'}
                        </span>

                        {inStock ? (
                          <button
                            type="button"
                            onClick={() => handleBuyAction(item, resolved.storeCode, affiliateUrl)}
                            className="px-3 py-1.5 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-slate-950 text-[11px] font-extrabold cursor-pointer transition-colors"
                          >
                            Buy {resolved.storeCode} ↗
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenProduct(item)}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer ${
                              isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            Other Stores
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* SHOP BY COUNTRY */}
          {localSiteData.showCountryShop && (
            <section className="space-y-4">
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">Shop by Country</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {PINTEREST_ALL_COUNTRIES.map((code) => {
                  const info = PINTEREST_STORES[code];
                  const active = country === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setCountry(code);
                        scrollToProducts();
                      }}
                      className={`h-14 px-4 rounded-2xl border flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all ${
                        active
                          ? 'border-[#F59E0B] bg-[#F59E0B]/15 ring-1 ring-[#F59E0B]'
                          : cardSurface
                      }`}
                    >
                      <span className="text-base">{info.flag}</span>
                      <span>{code}</span>
                      <span className={`truncate font-medium ${mutedText}`}>{info.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* HOW IT WORKS */}
          {localSiteData.showHowItWorks && (
            <section
              ref={howItWorksRef}
              id="affhub-how-it-works"
              className={`rounded-3xl border p-6 sm:p-8 scroll-mt-20 ${cardSurface}`}
            >
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight mb-6">How It Works</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    icon: 'public',
                    title: '1. Auto-localized Store',
                    body: 'Visitors see prices, currency, and live stock tailored to US, India, Brazil, Mexico, or US fallback for Indonesia.',
                  },
                  {
                    icon: 'touch_app',
                    title: '2. Pin Discovery to Product',
                    body: 'Pinterest pins link straight into rich product cards with multi-country availability and Pinterest Save triggers.',
                  },
                  {
                    icon: 'shopping_bag',
                    title: '3. Tracked /go Checkout',
                    body: 'Clicking Buy appends your Amazon Associate tag and routes securely to Amazon while logging campaign clicks.',
                  },
                ].map((step) => (
                  <div key={step.title} className="flex items-start gap-3.5">
                    <span className="w-11 h-11 rounded-2xl bg-[#F59E0B]/15 text-amber-500 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[22px]">{step.icon}</span>
                    </span>
                    <div>
                      <h3 className="text-sm font-bold">{step.title}</h3>
                      <p className={`text-xs mt-1 leading-relaxed ${mutedText}`}>{step.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      )}

      {/* FOOTER */}
      <footer
        className={`mt-10 border-t py-8 px-4 sm:px-6 ${
          isDark ? 'border-slate-800 bg-[#090D16]' : 'border-slate-200 bg-white/60'
        }`}
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 font-extrabold">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: localSiteData.accentColor || '#E60023' }}
            />
            <span>{localSiteData.brandName}</span>
          </div>

          <nav className={`flex items-center gap-5 font-semibold ${mutedText}`}>
            <button type="button" onClick={() => setFooterModal('about')} className="hover:underline cursor-pointer">
              About
            </button>
            <button type="button" onClick={() => setFooterModal('contact')} className="hover:underline cursor-pointer">
              Contact
            </button>
            <button type="button" onClick={() => setFooterModal('privacy')} className="hover:underline cursor-pointer">
              Privacy &amp; Disclosure
            </button>
          </nav>

          <InlineEditable
            as="p"
            value={localSiteData.disclosureText}
            enabled={isLivePreview}
            onCommit={(val) => commitInlineText('disclosureText', val)}
            className={`text-[11px] text-center sm:text-right max-w-xs ${mutedText}`}
          />
        </div>
      </footer>

      {/* MODALS */}
      <CountrySelectorModal
        isOpen={isCountryModalOpen}
        country={country}
        isDark={isDark}
        onSelect={(c) => {
          setCountry(c);
          showNotice(`Switched store to ${PINTEREST_STORES[c].amazonName}`);
        }}
        onClose={() => setIsCountryModalOpen(false)}
      />

      <ProductDetailModal
        key={selectedProduct?.id || 'none'}
        product={selectedProduct}
        country={country}
        siteData={localSiteData}
        isPro={isPro}
        isDark={isDark}
        isSaved={selectedProduct ? savedIds.includes(selectedProduct.id) : false}
        onToggleSave={toggleSaveProduct}
        onBuyClick={handleBuyAction}
        onClose={() => setSelectedProduct(null)}
      />

      {isPro && (
        <SavedBoardModal
          isOpen={isSavedDrawerOpen}
          products={savedProducts}
          country={country}
          isDark={isDark}
          onRemove={toggleSaveProduct}
          onOpenProduct={(p) => handleOpenProduct(p)}
          onClose={() => setIsSavedDrawerOpen(false)}
        />
      )}

      <FooterInfoModal
        section={footerModal}
        siteData={localSiteData}
        isDark={isDark}
        onClose={() => setFooterModal(null)}
      />

      {/* Live Toast */}
      {toastMsg && (
        <div className="fixed bottom-4 right-4 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white border border-amber-400/40 shadow-2xl text-xs font-bold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
};

export const PinterestSiteTemplate: React.FC<TemplateProps> = (props) => (
  <PinterestStorefrontExperience {...props} variant="basic" />
);

export const PinterestProTemplate: React.FC<TemplateProps> = (props) => (
  <PinterestStorefrontExperience {...props} variant="pro" />
);
