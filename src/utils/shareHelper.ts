import { EventData, PortfolioData } from '@/types';

interface AutoShareTextOptions {
  templateId?: string;
  category?: string;
  templateName?: string;
  eventData?: Partial<EventData>;
  portfolioData?: PortfolioData;
}

/**
 * Automatically generates a clean share message directly from the user's
 * current editing panel details (name, title, subtitle, date, time, venue).
 */
export function generateAutoShareText({
  templateId = '',
  category = '',
  templateName = '',
  eventData,
  portfolioData,
}: AutoShareTextOptions): string {
  const dt = portfolioData?.defaultTexts || {};
  const hasDefaultTexts = Object.keys(dt).length > 0;

  const isPortfolio =
    category === 'portfolio' ||
    templateId.includes('portfolio') ||
    eventData?.eventType?.toLowerCase() === 'portfolio';
  const isWedding =
    category === 'wedding' ||
    templateId.includes('wedding') ||
    eventData?.eventType?.toLowerCase() === 'wedding';
  const isPinterest =
    category === 'pinterest' ||
    templateId.includes('pinterest') ||
    eventData?.eventType?.toLowerCase().includes('pinterest');

  const clean = (v?: string) => (v || '').replace(/\s+/g, ' ').trim();

  // 1. Primary Name / Headline from edited fields
  const celebrantName = clean(dt.celebrantName);
  const eventTitle = clean(dt.eventTitle);
  const giantAge = clean(dt.giantAge);
  const celebrantAge = clean(dt.celebrantAge);
  const heroTitle = clean(dt.heroTitle || dt.heroHeading || dt.heroName);
  const brandName = clean(dt.brandName || dt.designerName || portfolioData?.creatorName);

  let headline = '';
  if (isPinterest) {
    headline = clean(eventData?.pinterestData?.brandName || eventData?.title || templateName || 'AffHub');
  } else if (isPortfolio) {
    headline = [brandName, heroTitle || clean(dt.slide1Title) || clean(portfolioData?.discipline)]
      .filter(Boolean)
      .join(' — ');
  } else if (celebrantName && eventTitle) {
    headline = `${celebrantName} ${eventTitle}`;
  } else if (celebrantName && (celebrantAge || giantAge)) {
    const ageVal = celebrantAge || (giantAge ? `${giantAge}th` : '');
    headline = `${celebrantName}'s ${ageVal} Birthday`;
  } else if (heroTitle && celebrantName) {
    headline = `${celebrantName} — ${heroTitle}`;
  } else {
    headline =
      heroTitle ||
      celebrantName ||
      clean(portfolioData?.title) ||
      clean(eventData?.title) ||
      clean(templateName);
  }

  // 2. Subtitle / Tagline
  const rawSubtitle = clean(
    dt.heroSubtitle ||
      dt.invitationKicker ||
      (hasDefaultTexts ? '' : eventData?.tagline) ||
      (isPortfolio ? portfolioData?.discipline : '')
  );
  const subtitle =
    rawSubtitle && !headline.toLowerCase().includes(rawSubtitle.toLowerCase())
      ? rawSubtitle
      : '';

  // 3. Date & Time (only from actively edited panel details or non-portfolio eventData)
  const dateText = isPortfolio
    ? ''
    : clean(dt.eventDateTime) ||
      [clean(dt.eventDate), clean(dt.eventTime)].filter(Boolean).join(' • ') ||
      (!hasDefaultTexts
        ? [clean(eventData?.date), clean(eventData?.time)].filter(Boolean).join(' • ')
        : '');

  // 4. Venue & Address
  const venueText = isPortfolio
    ? ''
    : [
        clean(dt.eventVenue || dt.venueName || (!hasDefaultTexts ? eventData?.venue : '')),
        clean(dt.eventAddress || dt.venueAddress || (!hasDefaultTexts ? eventData?.address : '')),
      ]
        .filter(Boolean)
        .join(', ');

  const hasDevanagari = /[\u0900-\u097F]/.test(`${headline} ${subtitle}`);
  const lines: string[] = [];

  if (isPinterest) {
    const pTitle = clean(eventData?.pinterestData?.brandName || eventData?.title || templateName || 'AffHub');
    const pSub = clean(eventData?.pinterestData?.heroSubtitle || eventData?.tagline);
    if (pTitle) lines.push(`📌 ${pTitle}`);
    if (pSub) lines.push(pSub);
  } else if (isPortfolio) {
    if (headline) lines.push(`✨ ${headline}`);
    if (subtitle) lines.push(subtitle);
  } else if (isWedding) {
    if (headline) lines.push(`💍 ${headline}`);
    if (subtitle) lines.push(subtitle);
    if (dateText) lines.push(`📅 ${dateText}`);
    if (venueText) lines.push(`📍 ${venueText}`);
  } else {
    if (headline) {
      lines.push(hasDevanagari ? `🎂 ${headline}` : `🎉 You're invited to ${headline}!`);
    }
    if (subtitle) lines.push(subtitle);
    if (dateText) lines.push(`📅 ${dateText}`);
    if (venueText) lines.push(`📍 ${venueText}`);
  }

  return lines.join('\n').trim();
}

/**
 * Returns either just the clean site URL (when includeDetailsText is false)
 * or the automatically generated details text + site URL (when true).
 */
export function buildSharePayload(
  liveUrl: string,
  includeDetailsText: boolean,
  autoText: string
): string {
  if (!includeDetailsText || !autoText.trim()) {
    return liveUrl;
  }
  return `${autoText.trim()}\n${liveUrl}`;
}
