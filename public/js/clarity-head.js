/* Microsoft Clarity: load only after analytics consent, from the document head. */
(() => {
  const meta = document.querySelector('meta[name="watair-clarity"]');
  if (!meta || meta.dataset.disabled === 'true' || !meta.dataset.src) return;
  const gtmId = document.querySelector('meta[name="watair-gtm"]')?.content || '';
  const validGtm = /^GTM-[A-Z0-9]{4,20}$/.test(gtmId);
  const storageKey = (validGtm ? 'watair_cookie_consent_gtm_v1_' + gtmId : 'watair_cookie_consent_v1') + '_clarity_' + meta.content;
  let loaded = false;
  let previous = '';
  function applyChoice(choice) {
    const analytics = choice?.analytics === true;
    const marketing = choice?.marketing === true;
    if (!analytics && !loaded) return;
    const consent = { ad_Storage: analytics && marketing ? 'granted' : 'denied', analytics_Storage: analytics ? 'granted' : 'denied' };
    const state = JSON.stringify(consent);
    if (loaded) {
      if (previous !== state) {
        window.clarity('consentv2', consent);
        previous = state;
      }
      if (!analytics) window.location.reload();
      return;
    }
    // Queue the consent signals before requesting Microsoft's script.
    window.clarity = window.clarity || function(){ (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity('consentv2', consent);
    previous = state;
    loaded = true;
    const script = document.createElement('script');
    script.async = true;
    script.src = meta.dataset.src;
    document.head.appendChild(script);
  }
  window.addEventListener('watair:consent', event => applyChoice(event.detail));
  try { applyChoice(JSON.parse(localStorage.getItem(storageKey) || 'null')); } catch {}
})();
