import React, { useState, useRef, useMemo, useEffect } from 'react';
import { PortfolioData } from '@/types';
import {
  getPortfolioSiteConfig,
  PortfolioSiteConfig,
} from './portfolioSiteDefaults';
import {
  DEFAULT_CHARACTER_1_IMG,
  TEMPLATE_AVATAR_PROMPTS,
  TEMPLATE_REFERENCE_IMAGES,
} from '@/templates/components/portfolioAssets';

export interface StitchMinimalPortfolioEditorProps {
  templateId: string;
  title?: string;
  tagline?: string;
  note?: string;
  venue?: string;
  address?: string;
  date?: string;
  photos?: any[];
  portfolioData?: PortfolioData;
  activeSubTab?: 'main-info' | 'default-info';
  onSubTabChange?: (tab: 'main-info' | 'default-info') => void;
  onChangeTitle?: (t: string) => void;
  onChangeTagline?: (tg: string) => void;
  onChangeNote?: (n: string) => void;
  onChangeVenue?: (v: string) => void;
  onChangeAddress?: (a: string) => void;
  onChangeDate?: (d: string) => void;
  onChangePhotos?: (p: any[]) => void;
  onChangePortfolioData: (data: PortfolioData) => void;
  onToast: (msg: string) => void;
  searchQuery?: string;
  onClearSearch?: () => void;
  isWebDeveloper?: boolean;
  activeCardIdx?: 0 | 1;
  onSelectCard?: (idx: 0 | 1) => void;
  onFocusField?: (field: { key: string; label: string } | null) => void;
}

const CATEGORY_ORDER = [
  'Header & Badges',
  'Hero & Typography',
  'About & Bio',
  'Services & Skills',
  'Showcases & Projects',
  'Contact & Footer',
  'Event & Celebrant',
  'Date, Time & Schedule',
  'Venue & Location',
  'Story & Invitation Note',
  'RSVP & WhatsApp Confirmation',
];

const CATEGORY_TITLES: Record<string, string> = {
  'Header & Badges': 'Header & badges',
  'Hero & Typography': 'Hero & typography',
  'About & Bio': 'About & bio',
  'Services & Skills': 'Services & skills',
  'Showcases & Projects': 'Showcases & projects',
  'Contact & Footer': 'Contact & footer',
  'Event & Celebrant': 'Event & celebrant',
  'Date, Time & Schedule': 'Date, time & schedule',
  'Venue & Location': 'Venue & location',
  'Story & Invitation Note': 'Story & invitation note',
  'RSVP & WhatsApp Confirmation': 'RSVP & WhatsApp confirmation',
};

type SiteField = PortfolioSiteConfig['fields'][number];

const formatFieldLabel = (label: string): string => {
  if (/[\u0900-\u097F]/.test(label)) return label;
  return label
    .replace('Player GamerTag / Logo', 'Player gamertag / logo')
    .replace('Navbar Brand Logo Name', 'Navbar brand name')
    .replace(/^Nav Link:\s*/i, 'Nav link: ');
};

const getFieldHelperText = (f: SiteField): string | undefined => {
  if (f.description) return f.description;
  if (f.key === 'brandName') return 'Shown top-left in the navbar';
  return undefined;
};

const isPairableField = (f: SiteField): boolean =>
  !f.isMultiline &&
  !f.description &&
  (f.key.startsWith('nav') || /^(skill|work|biome|wish)\d+$/i.test(f.key));

const groupFieldsIntoRows = (fields: SiteField[]): SiteField[][] => {
  const rows: SiteField[][] = [];
  let i = 0;
  while (i < fields.length) {
    const current = fields[i];
    const next = fields[i + 1];
    if (isPairableField(current) && next && isPairableField(next)) {
      rows.push([current, next]);
      i += 2;
    } else {
      rows.push([current]);
      i += 1;
    }
  }
  return rows;
};

export const StitchMinimalPortfolioEditor: React.FC<StitchMinimalPortfolioEditorProps> = ({
  templateId,
  portfolioData,
  onChangePhotos,
  onChangePortfolioData,
  onToast,
  searchQuery = '',
  onClearSearch,
  isWebDeveloper = false,
  activeCardIdx = 0,
  onSelectCard,
  onFocusField,
}) => {
  const siteConfig: PortfolioSiteConfig = useMemo(() => getPortfolioSiteConfig(templateId), [templateId]);

  // Safe portfolio data object: strictly respects empty strings and does not revert to fallbacks
  const safeData = useMemo<PortfolioData>(() => {
    const p = portfolioData || {};
    const dt = p.defaultTexts || {};
    const mergedDefaultTexts: Record<string, string> = {
      ...siteConfig.defaultTexts,
      ...dt,
    };

    return {
      templateId,
      creatorName: p.creatorName !== undefined ? p.creatorName : siteConfig.creatorName,
      brand: p.brand !== undefined ? p.brand : siteConfig.creatorName,
      discipline: p.discipline !== undefined ? p.discipline : siteConfig.discipline,
      title: p.title !== undefined ? p.title : (siteConfig.defaultTexts.heroTitle || siteConfig.name),
      statusNote: p.statusNote !== undefined ? p.statusNote : (siteConfig.defaultTexts.heroYearTag || ''),
      creatorRole: p.creatorRole !== undefined ? p.creatorRole : siteConfig.discipline,
      customAvatarUrl: p.customAvatarUrl,
      ...p,
      defaultTexts: mergedDefaultTexts,
      hire: {
        mode: 'whatsapp',
        whatsapp: p.hire?.whatsapp !== undefined ? p.hire.whatsapp : (siteConfig.defaultTexts.whatsappNumber || ''),
        waText: p.hire?.waText !== undefined ? p.hire.waText : 'Hi! I saw your portfolio and would like to discuss an opportunity.',
        email: p.hire?.email !== undefined ? p.hire.email : (siteConfig.defaultTexts.contactEmail || siteConfig.defaultTexts.emailAddress || 'hello@yourname.com'),
        subject: p.hire?.subject !== undefined ? p.hire.subject : 'Project Inquiry',
        phone: p.hire?.phone !== undefined ? p.hire.phone : (siteConfig.defaultTexts.contactPhone || siteConfig.defaultTexts.whatsappNumber || ''),
        label: p.hire?.label !== undefined ? p.hire.label : (siteConfig.defaultTexts.btnViewWork || siteConfig.defaultTexts.btnExploreWorld || 'Work With Me'),
        fallback: p.hire?.fallback !== undefined ? p.hire.fallback : (siteConfig.defaultTexts.contactEmail ? `mailto:${siteConfig.defaultTexts.contactEmail}` : 'mailto:hello@yourname.com'),
      },
      nav: {
        l1: p.nav?.l1 !== undefined ? p.nav.l1 : 'Projects',
        u1: p.nav?.u1 !== undefined ? p.nav.u1 : '#work',
        l2: p.nav?.l2 !== undefined ? p.nav.l2 : (siteConfig.defaultTexts.btnContact || siteConfig.defaultTexts.btnWatchGameplay || 'Contact'),
        u2: p.nav?.u2 !== undefined ? p.nav.u2 : '#contact',
      },
      socialLinks: {
        github: p.socialLinks?.github ?? 'https://github.com/',
        linkedin: p.socialLinks?.linkedin ?? 'https://linkedin.com/',
        twitter: p.socialLinks?.twitter ?? 'https://twitter.com/',
        behance: p.socialLinks?.behance ?? 'https://behance.net/',
        artstation: p.socialLinks?.artstation ?? 'https://artstation.com/',
        youtube: p.socialLinks?.youtube ?? 'https://youtube.com/',
        discord: p.socialLinks?.discord ?? 'https://discord.gg/',
        instagram: p.socialLinks?.instagram ?? 'https://instagram.com/',
      },
    };
  }, [siteConfig, portfolioData, templateId]);

  // Group siteConfig.fields by category
  const categories = useMemo(() => {
    const map: Record<string, SiteField[]> = {};
    siteConfig.fields.forEach((f) => {
      if (!map[f.category]) map[f.category] = [];
      map[f.category].push(f);
    });
    return map;
  }, [siteConfig]);

  const activeCategoryNames = useMemo(
    () => CATEGORY_ORDER.filter((catName) => categories[catName] && categories[catName].length > 0),
    [categories]
  );

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [expandedMore, setExpandedMore] = useState<Record<string, boolean>>({});
  const [avatarStep, setAvatarStep] = useState<1 | 2 | 3 | 4>(4);

  // Open only the first category by default per template
  useEffect(() => {
    const first = activeCategoryNames[0];
    setOpenSections(first ? { [first]: true } : {});
    setExpandedMore({});
    setAvatarStep(4);
  }, [templateId, activeCategoryNames]);

  const toggleSection = (cat: string) => {
    setOpenSections((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const toggleShowMore = (cat: string) => {
    setExpandedMore((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const [isProcessingImg, setIsProcessingImg] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFieldChange = (key: string, val: string) => {
    const updatedTexts = {
      ...(safeData.defaultTexts || {}),
      [key]: val,
    };

    const patch: Partial<PortfolioData> = {
      defaultTexts: updatedTexts,
    };

    // Propagate key bindings to top-level portfolioData fields for direct sync
    if (key === 'heroTitle' || key === 'heroHeading' || key === 'heroName') {
      patch.title = val;
    }
    if (key === 'heroSubtitle' || key === 'discipline') {
      patch.discipline = val;
    }
    if (key === 'brandName' || key === 'creatorName') {
      patch.creatorName = val;
      patch.brand = val;
    }
    if (key === 'heroYearTag' || key === 'headerDate' || key === 'statusNote') {
      patch.statusNote = val;
    }
    if (key === 'contactEmail' || key === 'emailAddress') {
      patch.hire = {
        mode: safeData.hire?.mode || 'whatsapp',
        whatsapp: safeData.hire?.whatsapp || '',
        waText: safeData.hire?.waText || '',
        subject: safeData.hire?.subject || 'Project Inquiry',
        phone: safeData.hire?.phone || '',
        label: safeData.hire?.label || 'Contact',
        ...(safeData.hire || {}),
        email: val,
        fallback: `mailto:${val}`,
      };
    }
    if (key === 'contactPhone' || key === 'whatsappNumber') {
      patch.hire = {
        mode: safeData.hire?.mode || 'whatsapp',
        whatsapp: val,
        waText: safeData.hire?.waText || '',
        email: safeData.hire?.email || '',
        subject: safeData.hire?.subject || 'Project Inquiry',
        label: safeData.hire?.label || 'Contact',
        fallback: safeData.hire?.fallback || '',
        ...(safeData.hire || {}),
        phone: val,
      };
    }

    onChangePortfolioData({
      ...safeData,
      ...patch,
    });
  };

  const handleSocialChange = (network: string, val: string) => {
    const updatedSocials = {
      ...(safeData.socialLinks || {}),
      [network]: val,
    };
    onChangePortfolioData({
      ...safeData,
      socialLinks: updatedSocials,
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onToast('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      onToast('Image size exceeds 8MB. Please select a smaller image.');
      return;
    }

    setIsProcessingImg(true);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      if (result) {
        if (onChangePhotos) {
          onChangePhotos([
            {
              id: `p-${Date.now()}`,
              url: result,
              caption: 'Portfolio Hero Avatar',
              isCover: true,
            },
          ]);
        }
        onChangePortfolioData({
          ...safeData,
          customAvatarUrl: result,
        });
        onToast('Portfolio asset updated & live synced!');
      }
      setIsProcessingImg(false);
    };
    reader.onerror = () => {
      setIsProcessingImg(false);
      onToast('Failed to load image file.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRestoreDefaultImage = () => {
    if (onChangePhotos) {
      onChangePhotos([]);
    }
    onChangePortfolioData({
      ...safeData,
      customAvatarUrl: undefined,
    });
    onToast('Restored default original template artwork!');
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const hasSocialLinks =
    templateId === '3d-in-motion-portfolio' ||
    templateId === 'alex-3d-designer-portfolio' ||
    templateId === 'motion-designer-portfolio' ||
    templateId === 'emiway-minecraft-portfolio';

  const socialKeywords =
    templateId === 'emiway-minecraft-portfolio'
      ? 'social link community youtube discord instagram'
      : templateId === '3d-in-motion-portfolio'
      ? 'social link instagram behance artstation linkedin'
      : 'social link instagram';

  const matchingCategories = useMemo(() => {
    return activeCategoryNames
      .map((catName, originalIdx) => {
        const allFields = categories[catName] || [];
        const catTitle = CATEGORY_TITLES[catName] || catName;
        const catSocialMatch =
          catName === 'Contact & Footer' &&
          hasSocialLinks &&
          socialKeywords.includes(normalizedQuery);

        const matchingFields = !isSearching
          ? allFields
          : allFields.filter((f) => {
              const helper = getFieldHelperText(f) || '';
              return (
                f.label.toLowerCase().includes(normalizedQuery) ||
                f.key.toLowerCase().includes(normalizedQuery) ||
                helper.toLowerCase().includes(normalizedQuery) ||
                catTitle.toLowerCase().includes(normalizedQuery)
              );
            });

        if (isSearching && matchingFields.length === 0 && !catSocialMatch) {
          return null;
        }

        return {
          catName,
          catTitle,
          sectionNumber: originalIdx + 1,
          allFields,
          matchingFields,
          catSocialMatch,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [activeCategoryNames, categories, hasSocialLinks, isSearching, normalizedQuery, socialKeywords]);

  const avatarInfo = TEMPLATE_AVATAR_PROMPTS[templateId];
  const refImg =
    TEMPLATE_REFERENCE_IMAGES[templateId] ||
    siteConfig.previewPoster ||
    (templateId === 'web-developer-portfolio' ? DEFAULT_CHARACTER_1_IMG : '');
  const isWebDevAvatar = templateId === 'web-developer-portfolio';
  const card2Info = isWebDevAvatar ? TEMPLATE_AVATAR_PROMPTS['web-developer-portfolio-card2'] : null;
  const card2Ref = isWebDevAvatar ? TEMPLATE_REFERENCE_IMAGES['web-developer-portfolio-card2'] || '' : '';

  const showAiAvatarCard =
    siteConfig.hasImages &&
    Boolean(avatarInfo) &&
    (!isSearching ||
      'ai avatar face swap png chatgpt gemini upload image'.includes(normalizedQuery));

  const showPlainImageCard =
    siteConfig.hasImages &&
    !avatarInfo &&
    (!isSearching || 'template artwork photo image upload png'.includes(normalizedQuery));

  const renderFieldInput = (f: SiteField) => {
    const currentVal = safeData.defaultTexts?.[f.key] ?? '';
    const helper = getFieldHelperText(f);
    const displayLabel = formatFieldLabel(f.label);

    return (
      <div key={f.key} className="min-w-0 space-y-1.5">
        <label className="block text-xs font-semibold text-zinc-800 leading-snug">
          {displayLabel}
        </label>

        {f.isMultiline ? (
          <textarea
            rows={2}
            value={currentVal}
            onFocus={() => onFocusField?.({ key: f.key, label: displayLabel })}
            onBlur={() => onFocusField?.(null)}
            onChange={(e) => handleFieldChange(f.key, e.target.value)}
            className="w-full min-w-0 text-[13px] px-3 py-2 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-zinc-900 resize-none transition"
            placeholder={siteConfig.defaultTexts[f.key] || ''}
          />
        ) : (
          <input
            type="text"
            value={currentVal}
            onFocus={() => onFocusField?.({ key: f.key, label: displayLabel })}
            onBlur={() => onFocusField?.(null)}
            onChange={(e) => handleFieldChange(f.key, e.target.value)}
            className="w-full min-w-0 text-[13px] px-3 py-2 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-zinc-900 transition"
            placeholder={siteConfig.defaultTexts[f.key] || ''}
          />
        )}

        {helper && (
          <span className="text-[11px] text-zinc-500 block leading-snug">{helper}</span>
        )}
      </div>
    );
  };

  const renderSocialLinksBlock = () => {
    if (
      templateId !== '3d-in-motion-portfolio' &&
      templateId !== 'alex-3d-designer-portfolio' &&
      templateId !== 'motion-designer-portfolio' &&
      templateId !== 'emiway-minecraft-portfolio'
    ) {
      return null;
    }

    const socialItems: Array<{ key: keyof NonNullable<PortfolioData['socialLinks']>; label: string; placeholder: string }> =
      templateId === 'emiway-minecraft-portfolio'
        ? [
            { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@channel' },
            { key: 'discord', label: 'Discord', placeholder: 'https://discord.gg/server' },
            { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/profile' },
          ]
        : templateId === '3d-in-motion-portfolio'
        ? [
            { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/yourprofile' },
            { key: 'behance', label: 'Behance', placeholder: 'https://behance.net/yourprofile' },
            { key: 'artstation', label: 'ArtStation', placeholder: 'https://artstation.com/yourprofile' },
            { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/yourprofile' },
          ]
        : [
            { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/yourprofile' },
          ];

    return (
      <div className="border-t border-zinc-100 pt-3 space-y-2">
        <span className="text-[11px] font-semibold text-zinc-500 block">
          {templateId === 'emiway-minecraft-portfolio'
            ? 'Gamer social & community links'
            : 'Social handles & links'}
        </span>
        <div className="space-y-2">
          {socialItems.map((item) => (
            <div key={item.key} className="flex items-center gap-2 min-w-0">
              <span className="w-[72px] shrink-0 text-[11px] text-zinc-500 font-medium truncate">
                {item.label}
              </span>
              <input
                type="text"
                value={safeData.socialLinks?.[item.key] ?? ''}
                onChange={(e) => handleSocialChange(item.key, e.target.value)}
                className="flex-1 min-w-0 w-full text-xs px-3 py-1.5 bg-white border border-zinc-200 rounded-xl text-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                placeholder={item.placeholder}
              />
            </div>
          ))}
        </div>
      </div>
    );
  };

  const stepPromptText: Record<1 | 2 | 3 | 4, string> = {
    1: 'Copy the AI prompt for this template',
    2: 'Paste the prompt + your face photo in ChatGPT or Gemini',
    3: 'Download the generated transparent PNG image',
    4: 'Upload the PNG you made in ChatGPT or Gemini',
  };

  return (
    <div className="w-full text-zinc-900 font-sans space-y-3 min-w-0">
      {/* Hidden shared file input for avatar / template artwork */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* Web Developer Portfolio Card 1 / Card 2 Switcher (Mobile; Desktop has it in Top Bar) */}
      {isWebDeveloper && onSelectCard && (
        <div className="lg:hidden bg-white rounded-2xl border border-zinc-200/80 p-2.5 flex items-center justify-between gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <span className="text-xs font-semibold text-zinc-700 pl-1">Active slide</span>
          <div className="inline-flex items-center bg-zinc-100 p-0.5 rounded-xl border border-zinc-200/80">
            <button
              type="button"
              onClick={() => onSelectCard(0)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeCardIdx === 0
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              Card 1
            </button>
            <button
              type="button"
              onClick={() => onSelectCard(1)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeCardIdx === 1
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              Card 2
            </button>
          </div>
        </div>
      )}

      {/* Numbered Collapsible Category Cards */}
      {matchingCategories.map(({ catName, catTitle, sectionNumber, allFields, matchingFields }) => {
        const isOpen = isSearching ? true : (openSections[catName] ?? false);
        const isShowingAll = isSearching || Boolean(expandedMore[catName]);
        const hasMoreFields = !isSearching && matchingFields.length > 3;
        const visibleFields =
          hasMoreFields && !isShowingAll ? matchingFields.slice(0, 3) : matchingFields;
        const hiddenCount = matchingFields.length - visibleFields.length;
        const fieldRows = groupFieldsIntoRows(visibleFields);
        const showSocialsInBody =
          catName === 'Contact & Footer' &&
          hasSocialLinks &&
          (!hasMoreFields || isShowingAll || isSearching);

        return (
          <div
            key={catName}
            className="bg-white rounded-2xl border border-zinc-200/80 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
          >
            {/* Category Accordion Header */}
            <button
              type="button"
              onClick={() => toggleSection(catName)}
              aria-expanded={isOpen}
              className="w-full px-3.5 sm:px-4 py-3 flex items-center justify-between gap-2 text-left bg-white hover:bg-zinc-50/70 transition cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span className="w-7 h-7 rounded-lg bg-zinc-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {sectionNumber}
                </span>
                <span className="text-[13.5px] font-semibold text-zinc-900 truncate">
                  {catTitle}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[11px] font-medium whitespace-nowrap">
                  {allFields.length} {allFields.length === 1 ? 'field' : 'fields'}
                </span>
                <svg
                  className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
            </button>

            {/* Category Accordion Body */}
            {isOpen && (
              <div className="px-3.5 sm:px-4 pb-4 pt-2 border-t border-zinc-100 space-y-3 bg-white">
                {fieldRows.map((row, rowIdx) =>
                  row.length === 2 ? (
                    <div key={`${row[0].key}-${row[1].key}`} className="grid grid-cols-2 gap-2.5">
                      {renderFieldInput(row[0])}
                      {renderFieldInput(row[1])}
                    </div>
                  ) : (
                    <React.Fragment key={row[0].key || rowIdx}>
                      {renderFieldInput(row[0])}
                    </React.Fragment>
                  )
                )}

                {showSocialsInBody && renderSocialLinksBlock()}

                {hasMoreFields && (
                  <button
                    type="button"
                    onClick={() => toggleShowMore(catName)}
                    className="w-full pt-1 text-center text-[13px] font-semibold text-indigo-600 hover:text-indigo-700 transition cursor-pointer"
                  >
                    {isShowingAll
                      ? 'Show fewer fields'
                      : `Show ${hiddenCount} more ${hiddenCount === 1 ? 'field' : 'fields'}`}
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Empty Search Result */}
      {isSearching &&
        matchingCategories.length === 0 &&
        !showAiAvatarCard &&
        !showPlainImageCard && (
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 text-center space-y-2">
            <p className="text-xs font-semibold text-zinc-800">
              No fields match &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="text-[11px] text-zinc-500">
              Try searching for headline, nav, bio, link, or avatar.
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

      {/* Template Photo Upload (for templates with images but no AI prompt, e.g. Sarah's 25th) */}
      {showPlainImageCard && (
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-3.5 sm:p-4 space-y-3 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13.5px] font-semibold text-zinc-900">Template photo</h3>
            <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[11px] font-medium">
              Optional
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-zinc-50 border border-zinc-200/80">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={safeData.customAvatarUrl || siteConfig.previewPoster || ''}
                alt="Artwork Preview"
                className="w-10 h-10 rounded-lg object-cover bg-white border border-zinc-200 shrink-0"
              />
              <div className="min-w-0">
                <span className="text-xs font-semibold text-zinc-900 block truncate">
                  {safeData.customAvatarUrl ? 'Custom photo uploaded' : 'Original template photo'}
                </span>
                <span className="text-[11px] text-zinc-500 block truncate">
                  {siteConfig.imageSummary.split(',')[0]}
                </span>
              </div>
            </div>
            {safeData.customAvatarUrl && (
              <button
                type="button"
                onClick={handleRestoreDefaultImage}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-zinc-600 hover:text-zinc-900 bg-white border border-zinc-200 cursor-pointer shrink-0"
              >
                Reset
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessingImg}
            className="w-full border-2 border-dashed border-zinc-200 hover:border-indigo-400 rounded-xl bg-zinc-50/40 hover:bg-indigo-50/20 py-5 px-4 text-center cursor-pointer transition disabled:opacity-50"
          >
            <span className="block text-[13px] font-semibold text-zinc-900">
              {isProcessingImg ? 'Processing image...' : 'Upload PNG'}
            </span>
            <span className="block text-[11px] text-zinc-500 mt-0.5">
              PNG, JPG or WebP · max 8 MB
            </span>
          </button>
        </div>
      )}

      {/* AI Avatar & Face Swap Card (4-Step Interactive Flow) */}
      {showAiAvatarCard && avatarInfo && (
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-3.5 sm:p-4 space-y-3 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13.5px] font-semibold text-zinc-900">AI avatar &amp; face swap</h3>
            <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[11px] font-medium shrink-0">
              Optional
            </span>
          </div>

          {/* 4-Step Segmented Progress Bar */}
          <div className="grid grid-cols-4 gap-1.5" role="tablist" aria-label="AI avatar steps">
            {([1, 2, 3, 4] as const).map((step) => (
              <button
                key={step}
                type="button"
                role="tab"
                aria-selected={avatarStep === step}
                aria-label={`Step ${step} of 4`}
                onClick={() => setAvatarStep(step)}
                className="py-1.5 cursor-pointer group focus:outline-none"
              >
                <span
                  className={`block h-1 w-full rounded-full transition-colors ${
                    step <= avatarStep
                      ? 'bg-[#4F46E5]'
                      : 'bg-zinc-200 group-hover:bg-zinc-300'
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Active Step Header */}
          <p className="text-xs leading-relaxed text-zinc-500">
            <strong className="font-semibold text-zinc-900">Step {avatarStep} of 4</strong>
            {' · '}
            {stepPromptText[avatarStep]}
          </p>

          {/* Step 1: Copy AI Prompt */}
          {avatarStep === 1 && (
            <div className="space-y-2.5">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 space-y-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  {refImg && (
                    <img
                      src={refImg}
                      alt="Reference"
                      className="w-11 h-11 rounded-lg object-cover bg-white border border-zinc-200 shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-semibold text-zinc-900 block truncate">
                      {avatarInfo.label}
                    </span>
                    <span className="text-[11px] text-zinc-500 block leading-snug">
                      {avatarInfo.description}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(avatarInfo.prompt);
                    onToast('✅ AI prompt copied! Paste it in ChatGPT or Gemini with your face photo.');
                    setAvatarStep(2);
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold transition cursor-pointer"
                >
                  Copy prompt for ChatGPT / Gemini
                </button>
              </div>

              {isWebDevAvatar && card2Info && (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 space-y-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {card2Ref && (
                      <img
                        src={card2Ref}
                        alt="Reference Card 2"
                        className="w-11 h-11 rounded-lg object-cover bg-white border border-zinc-200 shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-semibold text-zinc-900 block truncate">
                        {card2Info.label}
                      </span>
                      <span className="text-[11px] text-zinc-500 block leading-snug">
                        {card2Info.description}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(card2Info.prompt);
                      onToast('✅ Card 2 prompt copied! Paste in ChatGPT or Gemini with your face photo.');
                      setAvatarStep(2);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-semibold transition cursor-pointer"
                  >
                    Copy Card 2 prompt
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between pt-0.5">
                <button
                  type="button"
                  onClick={() => setAvatarStep(4)}
                  className="text-[11px] font-medium text-zinc-500 hover:text-zinc-800 cursor-pointer"
                >
                  Skip to upload
                </button>
                <button
                  type="button"
                  onClick={() => setAvatarStep(2)}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  Next: Open AI →
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Open ChatGPT or Gemini */}
          {avatarStep === 2 && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <a
                  href="https://chatgpt.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-900 text-xs font-semibold transition"
                >
                  Open ChatGPT
                </a>
                <a
                  href="https://gemini.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-900 text-xs font-semibold transition"
                >
                  Open Gemini
                </a>
              </div>
              <div className="flex items-center justify-between pt-0.5">
                <button
                  type="button"
                  onClick={() => setAvatarStep(1)}
                  className="text-[11px] font-medium text-zinc-500 hover:text-zinc-800 cursor-pointer"
                >
                  ← Back to prompt
                </button>
                <button
                  type="button"
                  onClick={() => setAvatarStep(3)}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  Next: Download PNG →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Download PNG tip */}
          {avatarStep === 3 && (
            <div className="space-y-2.5">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 text-xs text-zinc-600 leading-relaxed">
                Save the generated avatar image as a transparent PNG on your device, then continue to upload it below.
              </div>
              <div className="flex items-center justify-between pt-0.5">
                <button
                  type="button"
                  onClick={() => setAvatarStep(2)}
                  className="text-[11px] font-medium text-zinc-500 hover:text-zinc-800 cursor-pointer"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => setAvatarStep(4)}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  Next: Upload PNG →
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Upload PNG (Default view matching design) */}
          {avatarStep === 4 && (
            <div className="space-y-2.5">
              {safeData.customAvatarUrl && (
                <div className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={safeData.customAvatarUrl}
                      alt="Your custom avatar"
                      className="w-10 h-10 rounded-lg object-contain bg-white border border-emerald-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-zinc-900 block truncate">
                        Custom avatar uploaded
                      </span>
                      <span className="text-[11px] text-emerald-700 block truncate">
                        Live on your site
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRestoreDefaultImage}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold text-zinc-600 hover:text-zinc-900 bg-white border border-zinc-200 cursor-pointer shrink-0"
                  >
                    Reset
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessingImg}
                className="w-full border-2 border-dashed border-zinc-200 hover:border-indigo-400 rounded-xl bg-zinc-50/40 hover:bg-indigo-50/20 py-5 px-4 text-center cursor-pointer transition disabled:opacity-50"
              >
                <span className="block text-[13px] font-semibold text-zinc-900">
                  {isProcessingImg ? 'Processing image...' : 'Upload PNG'}
                </span>
                <span className="block text-[11px] text-zinc-500 mt-0.5">
                  PNG, JPG or WebP · max 8 MB
                </span>
              </button>

              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setAvatarStep(1)}
                  className="text-[11px] font-medium text-zinc-400 hover:text-indigo-600 transition cursor-pointer"
                >
                  Need an AI prompt? View Step 1
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
