/**
 * Detecta se o app está sendo executado em ambiente instalado (PWA, Capacitor, Cordova, etc)
 */
export function isInstalledApp() {
  if (typeof window === 'undefined') return false;

  try {
    // 1. Capacitor/Cordova
    if (window.Capacitor || window.cordova) {
      return true;
    }

    // 2. PWA instalado (standalone mode)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      return true;
    }
    if (window.navigator.standalone === true) {
      return true;
    }

    // 3. WebView detectado por user agent
    const ua = (navigator.userAgent || '').toLowerCase();
    
    // Android WebView
    if (ua.includes('wv') || ua.includes('android') && ua.includes('version/') && !ua.includes('chrome')) {
      return true;
    }

    // iOS WebView/WKWebView
    if (/(iphone|ipod|ipad).*applewebkit(?!.*safari)/i.test(ua)) {
      return true;
    }

    // WebView genérico
    if (ua.includes('webview')) {
      return true;
    }

    // 4. In-app browsers conhecidos (Facebook, Instagram, etc)
    const inAppBrowsers = ['fban', 'fbav', 'instagram', 'twitter', 'line'];
    if (inAppBrowsers.some(browser => ua.includes(browser))) {
      return true;
    }

    return false;
  } catch (error) {
    console.warn('[appDetector] Erro ao detectar ambiente:', error);
    return false;
  }
}

/**
 * Abre URL em navegador externo, forçando sair da webview
 * Suporta Capacitor, Cordova, Android Intents, iOS, e fallbacks
 */
export function openInExternalBrowser(url) {
  try {
    if (typeof window === 'undefined') return;
    const href = String(url);

    console.log('[openInExternalBrowser] Tentando abrir:', href);

    // 1) Capacitor Browser plugin
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser) {
      console.log('[openInExternalBrowser] Usando Capacitor Browser');
      window.Capacitor.Plugins.Browser.open({ url: href });
      return;
    }

    // 2) Cordova InAppBrowser (abre no app externo com _system)
    if (window.cordova && window.cordova.InAppBrowser) {
      console.log('[openInExternalBrowser] Usando Cordova InAppBrowser');
      window.cordova.InAppBrowser.open(href, '_system');
      return;
    }

    // 3) ANDROID: usar INTENT para forçar abrir no Chrome
    const isAndroid = /android/i.test(navigator.userAgent || '');
    if (isAndroid) {
      console.log('[openInExternalBrowser] Detectado Android, usando Intent');
      const encoded = encodeURIComponent(href);
      // Tenta Chrome direto
      const intent = `intent://${href.replace(/^https?:\/\//,'')}`
        + '#Intent;scheme=https;package=com.android.chrome;end';
      // Abre intent; se não der, cai no fallback abaixo
      window.location.href = intent;
      setTimeout(() => {
        // fallback: tenta abrir com window.open fora da webview
        console.log('[openInExternalBrowser] Fallback Android: tentando window.open');
        const w = window.open(href, '_blank');
        if (!w) {
          console.log('[openInExternalBrowser] window.open falhou, usando location.href');
          window.location.href = href;
        }
      }, 300);
      return;
    }

    // 4) iOS: usar setTimeout + _blank (safari) e fallback
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent || '');
    if (isIOS) {
      console.log('[openInExternalBrowser] Detectado iOS, tentando abrir no Safari');
      // abre em nova aba (safari) – em WKWebView costuma sair para o Safari
      const w = window.open(href, '_blank', 'noopener,noreferrer');
      if (!w) {
        console.log('[openInExternalBrowser] window.open falhou no iOS, usando location.href');
        setTimeout(() => { window.location.href = href; }, 150);
      }
      return;
    }

    // 5) Fallback geral (desktop/pwa)
    console.log('[openInExternalBrowser] Usando fallback geral (desktop/PWA)');
    const w = window.open(href, '_blank', 'noopener,noreferrer');
    if (!w) {
      console.log('[openInExternalBrowser] window.open falhou, usando location.href');
      window.location.href = href;
    }
  } catch (e) {
    console.warn('[openInExternalBrowser] Exceção capturada, usando fallback final:', e);
    window.location.href = url;
  }
}