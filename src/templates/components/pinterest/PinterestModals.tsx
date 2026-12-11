import React, { useState } from 'react';
import { PinterestProduct, PinterestSiteData, PinterestStoreCode } from '@/types/event';
import {
  PINTEREST_ALL_COUNTRIES,
  PINTEREST_STORE_CODES,
  PINTEREST_STORES,
  PRODUCT_ARTWORK,
  appendAmazonAffiliateTag,
  buildPinterestSaveIntentUrl,
  formatPinterestPrice,
} from '../pinterestDefaults';

interface CountryModalProps {
  isOpen: boolean;
  country: PinterestStoreCode;
  isDark: boolean;
  onSelect: (code: PinterestStoreCode) => void;
  onClose: () => void;
}

export const CountrySelectorModal: React.FC<CountryModalProps> = ({
  isOpen,
  country,
  isDark,
  onSelect,
  onClose,
}) => {
  const [draft, setDraft] = useState<PinterestStoreCode>(country);
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Choose your country"
        className={`relative z-10 w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border p-6 shadow-2xl ${
          isDark
            ? 'bg-slate-900 border-slate-700 text-white'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold">Choose your country</h3>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Localizes Amazon links, currency &amp; real-time stock.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
              isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-600'
            }`}
            aria-label="Close"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {PINTEREST_ALL_COUNTRIES.map((code) => {
            const info = PINTEREST_STORES[code];
            const selected = draft === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setDraft(code)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                  selected
                    ? isDark
                      ? 'border-amber-400 bg-amber-400/10 text-white'
                      : 'border-amber-500 bg-amber-50 text-slate-900'
                    : isDark
                    ? 'border-slate-700 bg-slate-800/60 text-slate-200 hover:border-slate-500'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{info.flag}</span>
                  <div>
                    <p className="text-sm font-semibold">{info.name}</p>
                    <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {info.amazonName} · {info.currency}
                      {info.note ? ` · ${info.note}` : ''}
                    </p>
                  </div>
                </div>
                {selected && (
                  <span className="material-symbols-outlined text-amber-500 text-[20px]">check_circle</span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            onSelect(draft);
            onClose();
          }}
          className="mt-5 w-full h-11 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
        >
          Apply Store ({PINTEREST_STORES[draft].amazonName})
        </button>
      </div>
    </div>
  );
};

interface ProductDetailModalProps {
  product: PinterestProduct | null;
  country: PinterestStoreCode;
  siteData: PinterestSiteData;
  isPro: boolean;
  isDark: boolean;
  isSaved: boolean;
  onToggleSave: (productId: string) => void;
  onBuyClick: (product: PinterestProduct, storeCode: 'US' | 'IN' | 'BR' | 'MX', affiliateUrl: string) => void;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  country,
  siteData,
  isPro,
  isDark,
  isSaved,
  onToggleSave,
  onBuyClick,
  onClose,
}) => {
  const [selectedStore, setSelectedStore] = useState<'US' | 'IN' | 'BR' | 'MX'>(
    country === 'ID' ? 'US' : country
  );
  const [imgIdx, setImgIdx] = useState(0);

  if (!product) return null;

  const images =
    product.galleryUrls && product.galleryUrls.length > 0
      ? product.galleryUrls
      : [product.imageUrl || PRODUCT_ARTWORK.walnutStand];
  const activeImg = images[imgIdx] || images[0] || PRODUCT_ARTWORK.walnutStand;

  const activeLink = product.links[selectedStore] || product.links.US;
  const storeMeta = PINTEREST_STORES[selectedStore];
  const affiliateTag = siteData.affiliateTags[selectedStore];
  const finalAffiliateUrl = appendAmazonAffiliateTag(activeLink.url, affiliateTag);
  const priceLabel = formatPinterestPrice(activeLink.price, activeLink.currency);
  const firstInStock = PINTEREST_STORE_CODES.find((c) => product.links[c]?.inStock);
  const pinterestSaveUrl = buildPinterestSaveIntentUrl({
    pageUrl: typeof window !== 'undefined' ? window.location.href : 'https://affhub.store',
    imageUrl: activeImg,
    description: `${product.name} — ${siteData.brandName}`,
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-md">
      <div className="fixed inset-0" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className={`relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl ${
          isDark
            ? 'bg-slate-900 border-slate-700 text-white'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className={`absolute top-4 right-4 z-20 w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
            isDark
              ? 'bg-slate-800/90 hover:bg-slate-700 text-slate-200'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        <div className="grid md:grid-cols-2 gap-6 p-5 sm:p-8">
          {/* Left: Gallery */}
          <div className="space-y-3">
            <div
              className={`relative aspect-[4/3] rounded-2xl overflow-hidden border ${
                isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'
              }`}
            >
              <img
                src={activeImg}
                alt={product.name}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = PRODUCT_ARTWORK.walnutStand;
                }}
                className="w-full h-full object-cover"
              />
              {isPro && product.badge && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#E60023] text-white text-[11px] font-bold shadow">
                  {product.badge}
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.slice(0, 4).map((src, i) => (
                  <button
                    key={`${src.slice(0, 24)}-${i}`}
                    type="button"
                    onClick={() => setImgIdx(i)}
                    className={`aspect-square rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                      i === imgIdx
                        ? 'border-amber-500 ring-2 ring-amber-500/30'
                        : isDark
                        ? 'border-slate-700 opacity-70 hover:opacity-100'
                        : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info & Store Buy Controls */}
          <div className="flex flex-col justify-between space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {product.category}
                </span>
                {isPro && product.boardName && (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-500">
                    Board: {product.boardName}
                  </span>
                )}
                {!activeLink.inStock && (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-500/20 text-slate-400">
                    Out of stock in {storeMeta.inLabel}
                  </span>
                )}
              </div>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight leading-snug">
                {product.name}
              </h2>

              <div className="mt-2 flex items-center gap-3">
                {priceLabel && (
                  <span
                    className={`text-2xl font-black ${
                      !activeLink.inStock
                        ? 'line-through opacity-50'
                        : isDark
                        ? 'text-amber-400'
                        : 'text-slate-900'
                    }`}
                  >
                    {priceLabel}
                  </span>
                )}
                {isPro && product.rating && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500">
                    ★ {product.rating.toFixed(1)}
                  </span>
                )}
              </div>

              <p
                className={`mt-3 text-sm leading-relaxed ${
                  isDark ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                {product.description}
              </p>

              {/* Store Picker */}
              <div className="mt-5">
                <p
                  className={`text-[11px] font-bold uppercase tracking-wider mb-2 ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Select Amazon Store
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {PINTEREST_STORE_CODES.map((code) => {
                    const st = PINTEREST_STORES[code];
                    const linkObj = product.links[code];
                    const isActive = selectedStore === code;
                    const inStock = linkObj?.inStock ?? false;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setSelectedStore(code)}
                        className={`flex items-center justify-center gap-1.5 h-11 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          isActive
                            ? isDark
                              ? 'border-amber-400 bg-amber-400/15 text-white'
                              : 'border-amber-500 bg-amber-50 text-slate-900'
                            : isDark
                            ? 'border-slate-700 bg-slate-800/70 text-slate-300 hover:border-slate-500'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span>{st.flag}</span>
                        <span>{code}</span>
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            inStock ? 'bg-emerald-500' : 'bg-slate-400'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Buy & Pinterest Save Actions */}
            <div className="space-y-3 pt-2">
              {activeLink.inStock ? (
                <button
                  type="button"
                  onClick={() => onBuyClick(product, selectedStore, finalAffiliateUrl)}
                  className="w-full h-12 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
                >
                  <span>Buy on {storeMeta.amazonName}</span>
                  <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                </button>
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled
                    className={`w-full h-12 rounded-xl font-bold text-sm cursor-not-allowed ${
                      isDark ? 'bg-slate-800 text-slate-500' : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    Unavailable on {storeMeta.amazonName}
                  </button>
                  {firstInStock && (
                    <button
                      type="button"
                      onClick={() => setSelectedStore(firstInStock)}
                      className="text-xs font-semibold text-amber-500 hover:underline cursor-pointer"
                    >
                      Try {PINTEREST_STORES[firstInStock].amazonName} (In Stock) →
                    </button>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={pinterestSaveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`h-10 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                    isDark
                      ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-white'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-900'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E60023]" />
                  <span>Save to Pinterest</span>
                </a>

                {isPro && (
                  <button
                    type="button"
                    onClick={() => onToggleSave(product.id)}
                    className={`h-10 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      isSaved
                        ? 'border-rose-500 bg-rose-500/15 text-rose-500'
                        : isDark
                        ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-white'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-900'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {isSaved ? 'bookmark_added' : 'bookmark_add'}
                    </span>
                    <span>{isSaved ? 'Saved to Board' : 'Save to Board'}</span>
                  </button>
                )}
              </div>

              <p className={`text-[11px] text-center ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Routes via <code className="font-mono">/go/{product.slug}?store={selectedStore}</code>
                {affiliateTag ? ` · Tag: ${affiliateTag}` : ''}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface SavedBoardModalProps {
  isOpen: boolean;
  products: PinterestProduct[];
  country: PinterestStoreCode;
  isDark: boolean;
  onRemove: (id: string) => void;
  onOpenProduct: (p: PinterestProduct) => void;
  onClose: () => void;
}

export const SavedBoardModal: React.FC<SavedBoardModalProps> = ({
  isOpen,
  products,
  country,
  isDark,
  onRemove,
  onOpenProduct,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  if (!isOpen) return null;

  const activeStore = country === 'ID' ? 'US' : country;

  const handleCopyBoard = async () => {
    const summary = products
      .map((p) => {
        const link = p.links[activeStore] || p.links.US;
        return `• ${p.name} (${formatPinterestPrice(link.price, link.currency)}) — ${link.url}`;
      })
      .join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Saved Pinterest Board"
        className={`relative z-10 w-full max-w-md h-full flex flex-col border-l shadow-2xl ${
          isDark
            ? 'bg-slate-900 border-slate-700 text-white'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div
          className={`p-5 border-b flex items-center justify-between ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="w-3 h-3 rounded-full bg-[#E60023]" />
            <div>
              <h3 className="font-bold text-base">Your Saved Board</h3>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {products.length} curated {products.length === 1 ? 'pin' : 'pins'} saved
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-500/10 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {products.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <span className="material-symbols-outlined text-[40px] opacity-40">bookmark_border</span>
              <p className="text-sm font-semibold">No pins saved yet</p>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Tap the bookmark icon on any card to build your personal shopping board.
              </p>
            </div>
          ) : (
            products.map((p) => {
              const link = p.links[activeStore] || p.links.US;
              return (
                <div
                  key={p.id}
                  className={`flex items-center gap-3 p-3 rounded-2xl border ${
                    isDark ? 'bg-slate-800/70 border-slate-700' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 cursor-pointer"
                    onClick={() => {
                      onClose();
                      onOpenProduct(p);
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm font-bold truncate cursor-pointer hover:underline"
                      onClick={() => {
                        onClose();
                        onOpenProduct(p);
                      }}
                    >
                      {p.name}
                    </p>
                    <p className="text-xs font-semibold text-amber-500 mt-0.5">
                      {formatPinterestPrice(link.price, link.currency)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(p.id)}
                    className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    title="Remove from board"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        {products.length > 0 && (
          <div
            className={`p-4 border-t space-y-2 ${
              isDark ? 'border-slate-800' : 'border-slate-200'
            }`}
          >
            <button
              type="button"
              onClick={handleCopyBoard}
              className="w-full h-11 rounded-xl bg-[#E60023] hover:bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span>{copied ? 'Board Links Copied!' : 'Copy Curated Board Links'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface FooterInfoModalProps {
  section: 'about' | 'contact' | 'privacy' | null;
  siteData: PinterestSiteData;
  isDark: boolean;
  onClose: () => void;
}

export const FooterInfoModal: React.FC<FooterInfoModalProps> = ({
  section,
  siteData,
  isDark,
  onClose,
}) => {
  if (!section) return null;

  const titles = {
    about: `About ${siteData.brandName}`,
    contact: 'Contact & Collaborations',
    privacy: 'Affiliate & Privacy Disclosure',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={onClose} />
      <div
        className={`relative z-10 w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-4 ${
          isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">{titles[section]}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-500/10 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {section === 'about' && (
          <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            {siteData.aboutText}
          </p>
        )}
        {section === 'contact' && (
          <div className="space-y-3 text-sm">
            <p className={isDark ? 'text-slate-300' : 'text-slate-600'}>
              Reach out for Pinterest board features, brand partnerships, or store inquiries:
            </p>
            <a
              href={`mailto:${siteData.contactEmail}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F59E0B] text-slate-950 font-bold text-xs"
            >
              <span className="material-symbols-outlined text-[16px]">mail</span>
              <span>{siteData.contactEmail}</span>
            </a>
          </div>
        )}
        {section === 'privacy' && (
          <div className={`space-y-2 text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            <p>{siteData.disclosureText}</p>
            <p className="text-xs opacity-80">
              Country selection is stored locally in your browser to show your nearest Amazon marketplace. No personal payment data is collected on this site.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
