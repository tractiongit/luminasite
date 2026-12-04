(() => {
  const measurementId = 'G-JLJFD85YGC';
  const origins = [
    {
      id: 'instagram_lara',
      source: 'instagram',
      medium: 'social',
      campaign: 'links_lara',
      content: 'bio_lara',
      pipeleadSource: 'insta_organico',
      whatsappLink: 'https://go.pipelead.to/w/WvO32h',
      label: 'Instagram da Lara',
    },
    {
      id: 'perfil_empresa_google',
      source: 'google',
      medium: 'organic',
      campaign: 'perfil_empresa',
      content: 'botao_site',
      pipeleadSource: 'google',
      whatsappLink: 'https://go.pipelead.to/w/7pX3px',
      label: 'Perfil da Empresa Google',
    },
  ];
  const websitePages = new Map([
    ['/', 'home'],
    ['/links/', 'links'],
    ['/pre-avaliacao/', 'pre_avaliacao'],
  ]);
  const publicWhatsAppLink = 'https://go.pipelead.to/w/FHiQn3';
  const incomingUrl = new URL(window.location.href);
  const pageType = websitePages.get(incomingUrl.pathname);
  const params = incomingUrl.searchParams;
  const origin = origins.find((candidate) =>
    params.get('utm_source') === candidate.source &&
    params.get('utm_medium') === candidate.medium &&
    params.get('utm_campaign') === candidate.campaign &&
    params.get('utm_content') === candidate.content
  );
  if (!pageType || !origin) return;

  const debug = params.get('lumina_debug') === '1';
  const campaignParams = {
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
  const whatsappUrl = applyCampaign(new URL(origin.whatsappLink), {
    ...campaignParams,
    utm_source: origin.pipeleadSource,
  });

  function decorateLinks() {
    for (const link of document.querySelectorAll('a[href]')) {
      if (link.href === publicWhatsAppLink) {
        link.href = whatsappUrl.href;
        link.dataset.acquisitionAction ||= 'whatsapp';
        continue;
      }
      const target = new URL(link.href);
      if (target.origin === incomingUrl.origin && websitePages.has(target.pathname)) {
        applyCampaign(target, campaignParams);
        if (debug) target.searchParams.set('lumina_debug', '1');
        link.href = target.href;
      }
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
