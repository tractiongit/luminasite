(() => {
  const measurementId = 'G-JLJFD85YGC';
  const directOrigin = {
    id: 'site_sem_origem',
    whatsappLink: 'https://go.pipelead.to/w/EYgj4U',
  };
  const googleAds = {
    id: 'google_ads',
    route: 'ads',
    source: 'google',
    medium: 'cpc',
    campaign: 'google_ads',
    content: 'site',
    pipeleadSource: 'google',
    whatsappLink: 'https://go.pipelead.to/w/FHiQn3',
    label: 'Google Ads',
  };
  const linkPageOrigins = [
    {
      id: 'instagram_lara',
      route: 'ig',
      source: 'instagram',
      medium: 'social',
      campaign: 'links_lara',
      content: 'bio_lara',
      pipeleadSource: 'insta_organico',
      whatsappLink: 'https://go.pipelead.to/w/WvO32h',
      label: 'Instagram da Lara',
    },
    {
      id: 'instagram_clinica',
      route: 'clinica',
      source: 'instagram',
      medium: 'social',
      campaign: 'links_clinica',
      content: 'bio_clinica',
      pipeleadSource: 'insta_organico',
      whatsappLink: 'https://go.pipelead.to/w/lNSUxo',
      label: 'Instagram da Lúmina',
    },
    {
      id: 'perfil_empresa_google',
      route: 'g',
      source: 'google',
      medium: 'organic',
      campaign: 'perfil_empresa',
      content: 'botao_site',
      pipeleadSource: 'google',
      whatsappLink: 'https://go.pipelead.to/w/7pX3px',
      label: 'Perfil da Empresa Google',
    },
  ];
  const origins = [googleAds, ...linkPageOrigins];
  const entryOrigins = new Map(linkPageOrigins.map((origin) => ['/links/' + origin.route, origin]));
  const websitePages = new Map([
    ['/', 'home'],
    ['/links', 'links'],
    ['/pre-avaliacao', 'pre_avaliacao'],
  ]);
  const previousWhatsAppLink = googleAds.whatsappLink;
  const incomingUrl = new URL(window.location.href);
  const normalizedPath = (path) => path.replace(/\/+$/, '') || '/';
  const pathname = normalizedPath(incomingUrl.pathname);
  const entryOrigin = entryOrigins.get(pathname);
  const pageType = entryOrigin ? 'links' : websitePages.get(pathname);
  const params = incomingUrl.searchParams;

  const adsClick = ['gclid', 'gbraid', 'wbraid'].some((key) => params.get(key)?.trim());
  const adsCampaign = params.get('utm_source')?.toLowerCase() === 'google' &&
    ['cpc', 'ppc', 'paidsearch', 'paid_search'].includes(params.get('utm_medium')?.toLowerCase());
  const legacyOrigin = origins.find((candidate) =>
    params.get('utm_source') === candidate.source &&
    params.get('utm_medium') === candidate.medium &&
    params.get('utm_campaign') === candidate.campaign &&
    params.get('utm_content') === candidate.content
  );
  const taggedOrigin = adsClick || adsCampaign ? googleAds : legacyOrigin;
  const carriedOrigin = origins.find((candidate) => candidate.route === params.get('origem'));
  const origin = entryOrigin ?? taggedOrigin ?? carriedOrigin ?? directOrigin;
  if (!pageType || (pageType === 'pre_avaliacao' && origin === directOrigin)) return;

  const debug = params.get('lumina_debug') === '1';
  const campaignParams = origin === directOrigin ? {} : {
    utm_source: origin.source,
    utm_medium: origin.medium,
    utm_campaign: origin.campaign,
    utm_content: origin.content,
  };

  function applyCampaign(url, campaign) {
    for (const [key, value] of Object.entries(campaign)) {
      url.searchParams.set(key, value);
    }
    return url;
  }

  const safePageUrl = applyCampaign(
    new URL(incomingUrl.pathname, incomingUrl.origin),
    campaignParams
  );
  const whatsappUrl = new URL(origin.whatsappLink);
  if (origin !== directOrigin) {
    applyCampaign(whatsappUrl, { ...campaignParams, utm_source: origin.pipeleadSource });
  }

  function decorateLinks() {
    for (const link of document.querySelectorAll('a[href]')) {
      if (link.href === directOrigin.whatsappLink || link.href === previousWhatsAppLink) {
        link.href = whatsappUrl.href;
        link.dataset.acquisitionAction ||= 'whatsapp';
        continue;
      }
      const target = new URL(link.href);
      const targetPath = normalizedPath(target.pathname);
      if (target.origin !== incomingUrl.origin || targetPath === pathname || !websitePages.has(targetPath)) continue;
      if (origin.route) target.searchParams.set('origem', origin.route);
      if (debug) target.searchParams.set('lumina_debug', '1');
      link.href = target.href;
    }
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };

  const safeReferrer = document.referrer ? new URL(document.referrer).origin : '';
  const context = {
    send_to: measurementId,
    page_location: safePageUrl.href,
    page_referrer: safeReferrer,
    page_type: pageType,
    acquisition_origin: origin.id,
  };
  if (debug) context.debug_mode = true;

  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: safePageUrl.href,
    page_referrer: safeReferrer,
  });
  window.gtag('event', 'page_view', context);

  const googleTag = document.createElement('script');
  googleTag.async = true;
  googleTag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(googleTag);

  decorateLinks();
  function trackClick(event) {
    const link = event.target.closest?.('a[data-acquisition-action]');
    if (!link || !link.hasAttribute('href')) return;

    const action = link.dataset.acquisitionAction;
    if (action === 'pre_avaliacao_whatsapp') {
      const destination = new URL(link.href);
      const message = destination.searchParams.get('text');
      const sourceLabel = '[Origem: ' + origin.label + ']';
      if (destination.hostname === 'wa.me' && message && !message.endsWith(sourceLabel)) {
        destination.searchParams.set('text', message + '\n\n' + sourceLabel);
        link.href = destination.href;
      }
    }

    window.gtag('event', 'lumina_acquisition_click', {
      ...context,
      cta_id: action,
    });
  }
  document.addEventListener('click', trackClick, true);
  document.addEventListener('auxclick', (event) => {
    if (event.button === 1) trackClick(event);
  }, true);
})();
