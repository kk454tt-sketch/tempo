import React, { useState } from 'react';
import { EventData, PinterestSiteData, PortfolioData, TemplateDefinition } from '@/types';
import { DeveloperPortfolioTemplate } from '@/templates/components/DeveloperPortfolioTemplate';
import { StitchMinimalPortfolioEditor } from './StitchMinimalPortfolioEditor';
import { PinterestSiteEditor } from './PinterestSiteEditor';
import {
  DEFAULT_PINTEREST_FREE_DATA,
  DEFAULT_PINTEREST_PRO_DATA,
} from '@/templates/components/pinterestDefaults';
import { generatePinterestExportHtml } from '@/templates/components/pinterestExportHtml';
import {
  DEFAULT_PORTFOLIO_CARD_1,
  DEFAULT_PORTFOLIO_CARD_2,
} from '@/templates/components/portfolioAssets';
import { getPortfolioSiteConfig } from './portfolioSiteDefaults';
import { generateAutoShareText, buildSharePayload } from '@/utils/shareHelper';
import { ShareDetailsToggle } from './ShareDetailsToggle';

interface PortfolioStudioViewProps {
  template: TemplateDefinition;
  eventData: EventData;
  portfolioData?: PortfolioData;
  onChangePortfolioData: (data: PortfolioData) => void;
  pinterestData?: PinterestSiteData;
  onChangePinterestData?: (data: PinterestSiteData) => void;
  onSave: (publishNow: boolean) => Promise<void>;
  isSaving: boolean;
  isPublishing: boolean;
  publishStatus: 'draft' | 'published';
  subdomain: string;
  onChangeSubdomain?: (slug: string) => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

export const PortfolioStudioView: React.FC<PortfolioStudioViewProps> = ({
  template,
  eventData,
  portfolioData,
  onChangePortfolioData,
  pinterestData,
  onChangePinterestData,
  onSave,
  isSaving,
  isPublishing,
  publishStatus,
  subdomain,
  onToast,
  onBack,
}) => {
  const [viewportMode, setViewportMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [mobileTab, setMobileTab] = useState<'editor' | 'preview'>('editor');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fieldSearch, setFieldSearch] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [includeShareText, setIncludeShareText] = useState(false);
  const [focusedField, setFocusedField] = useState<{ key: string; label: string } | null>(null);

  const siteConfig = getPortfolioSiteConfig(template.id);
  const liveUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/e/${subdomain || template.id}`
    : `https://tempo-fbfbb.web.app/e/${subdomain || template.id}`;
  const displayUrl = liveUrl.replace(/^https?:\/\//, '');

  const autoShareText = React.useMemo(
    () =>
      generateAutoShareText({
        templateId: template.id,
        category: template.category,
        templateName: template.name,
        eventData,
        portfolioData,
      }),
    [template.id, template.category, template.name, eventData, portfolioData]
  );

  const waShareMessage = buildSharePayload(liveUrl, includeShareText, autoShareText);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopiedLink(true);
      onToast('✓ Website link copied to clipboard!');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      onToast('Failed to copy link.');
    }
  };

  const isPinterestSite = template.category === 'pinterest';
  const resolvedPinterestData: PinterestSiteData = React.useMemo(() => {
    const base =
      template.id === 'pinterest-affiliate-pro'
        ? DEFAULT_PINTEREST_PRO_DATA
        : DEFAULT_PINTEREST_FREE_DATA;
    return pinterestData || eventData.pinterestData || base;
  }, [template.id, pinterestData, eventData.pinterestData]);

  // Generate and download standalone clean HTML
  const handleDownloadHtml = () => {
    if (isPinterestSite) {
      const html = generatePinterestExportHtml(resolvedPinterestData);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${template.id}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      onToast('Pinterest storefront HTML exported successfully!');
      return;
    }

    const htmlFileMap: Record<string, string> = {
      'design-gallery-portfolio': '/html-templates/design-gallery-portfolio.html',
      '3d-in-motion-portfolio': '/html-templates/3d-in-motion-portfolio.html',
      'emiway-minecraft-portfolio': '/html-templates/emiway-minecraft-portfolio.html',
      'alex-3d-designer-portfolio': '/html-templates/alex-3d-designer-portfolio.html',
      'motion-designer-portfolio': '/html-templates/motion-designer-portfolio.html',
      'web-developer-portfolio': '/html-templates/web-developer-portfolio.html',
      'editorial-evelyn-30th': '/html-templates/editorial-evelyn-30th.html',
      'midnight-party-sarah-25th': '/html-templates/midnight-party-sarah-25th.html',
      'interactive-modern-invite': '/html-templates/interactive-modern-invite.html',
      'enchanted-whispering-pines': '/html-templates/enchanted-whispering-pines.html',
      'royal-luxury-envelope': '/html-templates/royal-luxury-envelope.html',
      'janamdin-mubarak-hindi': '/html-templates/janamdin-mubarak-hindi.html',
    };

    const targetUrl = htmlFileMap[template.id];
    if (targetUrl) {
      fetch(targetUrl)
        .then((res) => res.text())
        .then((rawHtml) => {
          const blob = new Blob([rawHtml], { type: 'text/html;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${template.id}.html`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          onToast('Portfolio HTML exported successfully!');
        })
        .catch(() => {
          onToast('Exporting current portfolio build...');
        });
      return;
    }
  };

  const handleResetValues = () => {
    if (isPinterestSite && onChangePinterestData) {
      const base =
        template.id === 'pinterest-affiliate-pro'
          ? DEFAULT_PINTEREST_PRO_DATA
          : DEFAULT_PINTEREST_FREE_DATA;
      onChangePinterestData(JSON.parse(JSON.stringify(base)));
      onToast('Reset Pinterest storefront to original template defaults.');
      return;
    }
    onChangePortfolioData({
      templateId: template.id,
      creatorName: siteConfig.creatorName,
      brand: siteConfig.creatorName,
      discipline: siteConfig.discipline,
      title: siteConfig.defaultTexts.heroTitle || siteConfig.defaultTexts.heroHeading || siteConfig.name,
      statusNote: siteConfig.defaultTexts.heroYearTag || siteConfig.defaultTexts.headerDate || siteConfig.defaultTexts.statusNote || '',
      creatorRole: siteConfig.discipline,
      defaultTexts: { ...siteConfig.defaultTexts },
      hire: {
        mode: 'whatsapp',
        whatsapp: '919876543210',
        waText: 'Hi! I saw your portfolio and would like to discuss an opportunity.',
        email: siteConfig.defaultTexts.contactEmail || siteConfig.defaultTexts.emailAddress || 'hello@yourname.com',
        phone: '+91 98765 43210',
        label: siteConfig.defaultTexts.btnViewWork || siteConfig.defaultTexts.btnExploreWorld || 'Work With Me',
        fallback: siteConfig.defaultTexts.contactEmail ? `mailto:${siteConfig.defaultTexts.contactEmail}` : 'mailto:hello@yourname.com',
      },
      nav: {
        l1: 'Projects',
        u1: '#work',
        l2: siteConfig.defaultTexts.btnContact || siteConfig.defaultTexts.btnWatchGameplay || 'Contact',
        u2: '#contact',
      },
      socialLinks: {
        instagram: 'https://instagram.com/',
        behance: 'https://behance.net/',
        artstation: 'https://artstation.com/',
        linkedin: 'https://linkedin.com/',
        github: 'https://github.com/',
        twitter: 'https://twitter.com/',
        youtube: 'https://youtube.com/',
        discord: 'https://discord.gg/',
      },
    });
    onToast('Reset values to template original defaults.');
  };

  // Guard against mismatched portfolio data from other templates
  React.useEffect(() => {
    if (portfolioData?.templateId && portfolioData.templateId !== template.id) {
      handleResetValues();
    }
  }, [template.id, portfolioData?.templateId]);

  const isWebDeveloper = template.id === 'web-developer-portfolio';
  const activeCardIdx: 0 | 1 = portfolioData?.activeCardIndex === 1 ? 1 : 0;

  const handleSelectCard = (idx: 0 | 1) => {
    const baseCard =
      idx === 0
        ? portfolioData?.card1 || DEFAULT_PORTFOLIO_CARD_1
        : portfolioData?.card2 || DEFAULT_PORTFOLIO_CARD_2;
    onChangePortfolioData({
      ...(portfolioData || {}),
      activeCardIndex: idx,
      discipline:
        baseCard.role ||
        (idx === 0 ? 'Full-stack web developer' : 'Creative frontend developer'),
      creatorName: baseCard.name || (idx === 0 ? 'Alex Rivers' : 'Kai Vance'),
    });
  };

  // Listen for inline edits from the iframe canvas (two-way live binding)
  React.useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === 'TEMPO_CANVAS_INLINE_EDIT') {
        const { key, value } = e.data;
        if (key && typeof value === 'string') {
          const currentP = portfolioData || {};
          const updatedDefaultTexts = {
            ...(currentP.defaultTexts || {}),
            [key]: value,
          };
          const patch: Partial<PortfolioData> = {
            templateId: template.id,
            defaultTexts: updatedDefaultTexts,
          };
          if (key === 'heroTitle' || key === 'heroHeading' || key === 'heroName') {
            patch.title = value;
          }
          if (key === 'heroSubtitle' || key === 'discipline') {
            patch.discipline = value;
          }
          if (key === 'brandName' || key === 'creatorName') {
            patch.creatorName = value;
            patch.brand = value;
          }
          if (key === 'heroYearTag' || key === 'headerDate' || key === 'statusNote') {
            patch.statusNote = value;
          }
          if (key === 'contactEmail' || key === 'emailAddress') {
            patch.hire = {
              mode: currentP.hire?.mode || 'whatsapp',
              whatsapp: currentP.hire?.whatsapp || '',
              waText: currentP.hire?.waText || '',
              subject: currentP.hire?.subject || 'Project Inquiry',
              phone: currentP.hire?.phone || '',
              label: currentP.hire?.label || 'Contact',
              fallback: `mailto:${value}`,
              ...(currentP.hire || {}),
              email: value,
            };
          }
          if (key === 'contactPhone' || key === 'whatsappNumber') {
            patch.hire = {
              mode: currentP.hire?.mode || 'whatsapp',
              whatsapp: value,
              waText: currentP.hire?.waText || '',
              email: currentP.hire?.email || '',
              subject: currentP.hire?.subject || 'Project Inquiry',
              label: currentP.hire?.label || 'Contact',
              fallback: currentP.hire?.fallback || '',
              ...(currentP.hire || {}),
              phone: value,
            };
          }
          onChangePortfolioData({
            ...currentP,
            ...patch,
          });
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [portfolioData, onChangePortfolioData]);

  // Real-time synchronized live event data for instant preview updates
  const liveEventData: EventData = React.useMemo(() => {
    return {
      ...eventData,
      title: isPinterestSite
        ? resolvedPinterestData.brandName
        : portfolioData?.title !== undefined
        ? portfolioData.title
        : eventData.title,
      tagline: isPinterestSite
        ? resolvedPinterestData.heroSubtitle
        : portfolioData?.discipline !== undefined
        ? portfolioData.discipline
        : eventData.tagline,
      note: portfolioData?.statusNote !== undefined ? portfolioData.statusNote : eventData.note,
      portfolioData: portfolioData,
      pinterestData: isPinterestSite ? resolvedPinterestData : eventData.pinterestData,
      __editorFocusedField: focusedField,
    } as EventData;
  }, [eventData, portfolioData, isPinterestSite, resolvedPinterestData, focusedField]);

  // Responsive frame sizing
  const getContainerMaxWidth = () => {
    if (viewportMode === 'mobile') return 'max-w-[390px] min-h-[620px] h-[min(780px,100%)]';
    if (viewportMode === 'tablet') return 'max-w-[768px] min-h-[660px] h-[min(860px,100%)]';
    return 'w-full max-w-[1140px] h-full min-h-[520px] lg:max-h-[88vh]';
  };

  // Fullscreen edge-to-edge preview
  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-black overflow-hidden select-none">
        {template.component ? (
          <template.component
            data={liveEventData}
            isLivePreview={false}
            onPinterestDataChange={onChangePinterestData}
          />
        ) : (
          <DeveloperPortfolioTemplate data={liveEventData} isLivePreview={false} />
        )}

        <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="px-4 py-2 rounded-md bg-white/90 hover:bg-white text-zinc-900 text-xs font-semibold shadow-xl transition cursor-pointer flex items-center gap-1.5"
          >
            <span>Exit Fullscreen</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F5F7] text-zinc-900 font-sans antialiased h-screen supports-[height:100dvh]:h-[100dvh] overflow-hidden flex flex-col selection:bg-indigo-600 selection:text-white">
      {/* Desktop TopNavigationBar (Single unified sleek bar matching desktop design) */}
      <header className="hidden lg:flex h-14 px-5 bg-white border-b border-zinc-200/80 z-20 shrink-0 items-center justify-between gap-4">
        {/* Left: Brand, Templates back link, Template name, Status & Card Switcher */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="font-bold text-xl tracking-tight text-zinc-900 flex items-center gap-0.5 focus:outline-none cursor-pointer shrink-0"
          >
            <span>tempo</span>
            <span className="text-emerald-500 font-black text-2xl leading-none">.</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="text-zinc-500 text-xs font-medium hover:text-zinc-900 transition flex items-center gap-1 cursor-pointer shrink-0 ml-1"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
            <span>Templates</span>
          </button>

          <span className="font-semibold text-zinc-900 text-[13px] truncate">
            {template.name}
          </span>

          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold shrink-0 ${
              publishStatus === 'published'
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100/90 text-amber-800'
            }`}
          >
            {publishStatus === 'published' ? 'Published' : 'Draft'}
          </span>

          {isWebDeveloper && (
            <div className="flex items-center gap-0.5 bg-zinc-100 p-0.5 rounded-xl border border-zinc-200/80 shrink-0">
              <button
                type="button"
                onClick={() => handleSelectCard(0)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                  activeCardIdx === 0
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Card 1
              </button>
              <button
                type="button"
                onClick={() => handleSelectCard(1)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                  activeCardIdx === 1
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Card 2
              </button>
            </div>
          )}
        </div>

        {/* Right: Export HTML, Preview, Save draft, Publish to web, Avatar */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Export HTML</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-800 bg-white hover:bg-zinc-50 border border-zinc-200 rounded-xl transition focus:outline-none cursor-pointer"
          >
            <svg className="w-3.5 h-3.5 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
            <span>Preview</span>
          </button>

          <button
            type="button"
            onClick={() => onSave(false)}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-800 bg-white hover:bg-zinc-50 border border-zinc-200 rounded-xl transition focus:outline-none cursor-pointer disabled:opacity-50"
          >
            <svg className="w-3.5 h-3.5 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
            <span>{isSaving ? 'Saving...' : 'Save draft'}</span>
          </button>

          <button
            type="button"
            onClick={() => onSave(true)}
            disabled={isPublishing}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-zinc-900 hover:bg-black rounded-xl shadow-sm transition focus:outline-none cursor-pointer disabled:opacity-50"
          >
            <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
            <span>{isPublishing ? 'Publishing...' : 'Publish to web'}</span>
          </button>

          <div className="w-8 h-8 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-800 flex items-center justify-center text-xs font-semibold shrink-0 ml-0.5">
            ST
          </div>
        </div>
      </header>
      {/* END: Desktop TopNavigationBar */}

      {/* Compact Mobile Navigation & Editor/Canvas Switcher (Mobile only: lg:hidden) */}
      <div className="lg:hidden flex items-center justify-between gap-2 px-3 py-2 bg-white border-b border-zinc-200/80 shrink-0 z-20">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to templates"
          className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 hover:text-zinc-900 px-1.5 py-1 rounded-lg hover:bg-zinc-100 transition cursor-pointer shrink-0"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
          <span className="hidden sm:inline">Templates</span>
        </button>

        <div className="inline-flex rounded-xl p-0.5 bg-zinc-100 border border-zinc-200/80 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMobileTab('editor')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1 whitespace-nowrap ${
              mobileTab === 'editor'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            <span>Content editor</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1 whitespace-nowrap ${
              mobileTab === 'preview'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            <span>Live canvas</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSave(false)}
          disabled={isSaving}
          className="px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700 transition cursor-pointer disabled:opacity-50 shrink-0"
        >
          {isSaving ? 'Saving' : 'Save'}
        </button>
      </div>

      {/* BEGIN: MainWorkspaceLayout */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* BEGIN: LeftInspectorColumn */}
        <aside
          className={`w-full lg:w-[375px] xl:w-[395px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-zinc-200 flex-col h-full min-h-0 overflow-hidden z-10 ${
            mobileTab === 'editor' ? 'flex' : 'hidden lg:flex'
          }`}
          data-purpose="content-inspector"
        >
          {/* Editor Header */}
          <div className="px-4 py-3.5 border-b border-zinc-200/80 bg-white shrink-0 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <h1 className="text-base font-bold text-zinc-900 leading-tight tracking-tight">
                Content editor
              </h1>
              <button
                type="button"
                onClick={() => onSave(false)}
                disabled={isSaving}
                title="Save draft"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:bg-emerald-100/80 transition disabled:opacity-70"
              >
                <span className={`w-1.5 h-1.5 rounded-full bg-emerald-500 ${isSaving ? 'animate-ping' : ''}`} />
                <span>{isSaving ? 'Saving...' : 'Saved just now'}</span>
              </button>
            </div>
            <p className="lg:hidden text-xs text-zinc-500 truncate">{template.name}</p>
            <p className="hidden lg:block text-xs text-zinc-500 leading-snug">
              Edit key copy and contact links. The preview updates as you type.
            </p>
          </div>

          {/* Scrollable Cards Area */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain bg-[#F4F5F7] px-3.5 sm:px-4 py-3.5 space-y-3">
            {/* Site Link Card */}
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-3.5 sm:p-4 space-y-3 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13.5px] font-semibold text-zinc-900">Site link</span>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${
                    publishStatus === 'published'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100/80 text-amber-800'
                  }`}
                >
                  {publishStatus === 'published' ? 'Live & published' : 'Unpublished draft'}
                </span>
              </div>

              {/* Public Link Input + Icon Buttons */}
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className="flex-1 min-w-0 px-3 py-2 bg-white border border-zinc-200 rounded-xl text-[13px] text-zinc-700 truncate select-all"
                  title={liveUrl}
                >
                  {displayUrl}
                </div>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  aria-label="Copy site link"
                  title="Copy site link"
                  className={`w-9 h-9 shrink-0 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                    copiedLink
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-600'
                      : 'bg-white border-zinc-200 hover:bg-zinc-50 text-zinc-700'
                  }`}
                >
                  {copiedLink ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                      />
                    </svg>
                  )}
                </button>
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open live site"
                  title="Open live site"
                  className="w-9 h-9 shrink-0 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 flex items-center justify-center transition"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                    />
                  </svg>
                </a>
              </div>

              {/* WhatsApp & Include Site Details (Stacked on Mobile, Side-by-Side on Desktop) */}
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(waShareMessage)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="order-1 lg:order-2 w-full lg:w-auto lg:shrink-0 flex items-center justify-center gap-2 py-2.5 lg:py-2 px-3 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800 text-[13px] lg:text-xs font-semibold transition"
                >
                  <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                  <span className="lg:hidden">Share via WhatsApp</span>
                  <span className="hidden lg:inline">WhatsApp</span>
                </a>

                <div className="order-2 lg:order-1 min-w-0 flex-1">
                  <ShareDetailsToggle
                    includeShareText={includeShareText}
                    onToggle={() => setIncludeShareText((prev) => !prev)}
                    autoShareText={autoShareText}
                    variant="checkbox"
                  />
                </div>
              </div>

              {includeShareText && autoShareText && (
                <p className="text-[11px] text-zinc-600 bg-zinc-50 border border-zinc-200/80 rounded-xl px-3 py-2 whitespace-pre-line leading-snug break-words">
                  {autoShareText}
                </p>
              )}
            </div>

            {/* Search Fields Box */}
            <div className="relative">
              <input
                type="text"
                value={fieldSearch}
                onChange={(e) => setFieldSearch(e.target.value)}
                placeholder="Search fields, e.g. headline or link"
                className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2.5 pr-9 text-[13px] text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
              />
              {fieldSearch && (
                <button
                  type="button"
                  onClick={() => setFieldSearch('')}
                  aria-label="Clear field search"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                  </svg>
                </button>
              )}
            </div>

            {isPinterestSite ? (
              <PinterestSiteEditor
                templateId={template.id}
                pinterestData={resolvedPinterestData}
                onChange={(next) => onChangePinterestData?.(next)}
                onToast={onToast}
                searchQuery={fieldSearch}
                onClearSearch={() => setFieldSearch('')}
              />
            ) : (
              <StitchMinimalPortfolioEditor
                templateId={template.id}
                title={portfolioData?.title || ''}
                tagline={portfolioData?.discipline || ''}
                note={portfolioData?.statusNote || ''}
                venue={eventData.venue || ''}
                address={eventData.address || ''}
                date={eventData.date || ''}
                photos={eventData.photos || []}
                portfolioData={portfolioData}
                onChangeTitle={(t) => {
                  onChangePortfolioData({ ...(portfolioData || {}), title: t });
                }}
                onChangeTagline={(tg) => {
                  onChangePortfolioData({ ...(portfolioData || {}), discipline: tg });
                }}
                onChangeNote={(n) => {
                  onChangePortfolioData({ ...(portfolioData || {}), statusNote: n });
                }}
                onChangePortfolioData={onChangePortfolioData}
                onToast={onToast}
                searchQuery={fieldSearch}
                onClearSearch={() => setFieldSearch('')}
                isWebDeveloper={isWebDeveloper}
                activeCardIdx={activeCardIdx}
                onSelectCard={handleSelectCard}
                onFocusField={setFocusedField}
              />
            )}
          </div>

          {/* Sticky Bottom Footer Bar */}
          <div className="px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-zinc-200 bg-white flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={handleResetValues}
              className="text-[13px] font-semibold text-red-600 hover:text-red-700 transition cursor-pointer py-1.5"
            >
              Reset values
            </button>
            <button
              type="button"
              onClick={() => onSave(true)}
              disabled={isPublishing}
              className="lg:hidden px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold shadow-sm transition cursor-pointer disabled:opacity-50"
            >
              {isPublishing ? 'Publishing...' : 'Publish changes'}
            </button>
            <span className="hidden lg:inline text-xs text-zinc-400">
              Auto-saves as you type
            </span>
          </div>
        </aside>
        {/* END: LeftInspectorColumn */}

        {/* BEGIN: RightCanvasPreview */}
        <section
          className={`flex-1 bg-[#F4F5F7] flex-col h-full min-h-0 overflow-hidden relative ${
            mobileTab === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
          data-purpose="live-canvas-preview-workspace"
        >
          {/* Canvas Top Control Bar */}
          <div className="h-12 bg-[#F8FAFC] border-b border-zinc-200/80 px-3 sm:px-5 flex items-center justify-between gap-2 shrink-0">
            {/* Live status */}
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-700 truncate">
                Live preview
              </span>
              <span className="hidden sm:inline text-[11px] text-zinc-400 truncate ml-1">
                Read-only · 100%
              </span>
            </div>

            {/* Viewport Switcher Toggles (Mobile, Tablet, Desktop) + Fullscreen */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center bg-white p-0.5 rounded-xl border border-zinc-200">
                <button
                  type="button"
                  onClick={() => setViewportMode('mobile')}
                  className={`p-1.5 rounded-lg transition cursor-pointer ${
                    viewportMode === 'mobile'
                      ? 'bg-zinc-100 text-zinc-900 shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                  title="Mobile Viewport"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => setViewportMode('tablet')}
                  className={`p-1.5 rounded-lg transition cursor-pointer ${
                    viewportMode === 'tablet'
                      ? 'bg-zinc-100 text-zinc-900 shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                  title="Tablet Viewport"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => setViewportMode('desktop')}
                  className={`p-1.5 rounded-lg transition cursor-pointer ${
                    viewportMode === 'desktop'
                      ? 'bg-zinc-100 text-zinc-900 shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                  title="Desktop Viewport"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className="p-2 rounded-xl bg-white border border-zinc-200 text-zinc-500 hover:text-zinc-900 transition cursor-pointer"
                title="Full Screen Canvas"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Canvas Viewport Surface */}
          <div className="flex-1 overflow-y-auto p-2 sm:p-4 md:p-6 flex justify-center min-h-0">
            {/* Live Rendered Web Page Frame (Browser Mockup Frame from code.html & Screenshot 2) */}
            <article
              className={`w-full bg-white border border-zinc-200/90 rounded-xl shadow-sm transition-all duration-300 overflow-hidden flex flex-col my-auto ${getContainerMaxWidth()}`}
              id="preview-viewport-container"
            >
              {/* Web Browser Mock Header */}
              <div className="h-8 border-b border-zinc-100 bg-zinc-50/70 px-3 flex items-center justify-between select-none shrink-0">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
                </div>
                <div className="text-[11px] font-mono text-zinc-500 bg-white px-3 py-0.5 rounded border border-zinc-200/60 truncate max-w-xs flex items-center gap-1.5">
                  <svg className="w-3 h-3 text-emerald-600 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{template.id}.canvas.design/live</span>
                </div>
                <div className="hidden sm:block w-10" />
              </div>

              {/* RENDERED WEBSITE CONTENT (Clean Live Preview with 100% fidelity) */}
              <div
                className={`flex-1 w-full h-full relative bg-white min-h-[480px] ${
                  isPinterestSite ? 'overflow-y-auto' : 'overflow-hidden'
                }`}
              >
                {template.component ? (
                  <template.component
                    data={liveEventData}
                    isLivePreview={true}
                    onPinterestDataChange={onChangePinterestData}
                    {...({ viewportMode } as any)}
                  />
                ) : (
                  <DeveloperPortfolioTemplate data={liveEventData} isLivePreview={true} viewportMode={viewportMode} />
                )}
              </div>
            </article>
          </div>
        </section>
        {/* END: RightCanvasPreview */}
      </main>
      {/* END: MainWorkspaceLayout */}
    </div>
  );
};
