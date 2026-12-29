// 도전장 페이지 공용. 점수는 이 브라우저 안에서만 계산하고 어디에도 보내지 않는다.
const Q = new URLSearchParams(location.search), KO = (navigator.language || '').toLowerCase().startsWith('ko');
const t = (ko, en) => (KO ? ko : en), $ = (s) => document.querySelector(s);
const int = (k) => (/^\d{1,10}$/.test(Q.get(k) || '') ? +Q.get(k) : null);
document.documentElement.lang = KO ? 'ko' : 'en';
function appLinks(app, scheme, query) {
  const referrer = encodeURIComponent('utm_source=dare&utm_medium=share' + (query ? '&' + query : ''));
  const store = `https://play.google.com/store/apps/details?id=${app}&referrer=${referrer}`;
  // 안드로이드에서는 앱이 있으면 바로 열고, 없으면 스토어로 보낸다.
  return /Android/i.test(navigator.userAgent) && query
    ? `intent://dare?${query}#Intent;scheme=${scheme};package=${app};S.browser_fallback_url=${encodeURIComponent(store)};end` : store;
}
async function share(text, url) {
  try {
    if (navigator.share) return await navigator.share({ text: text + '\n' + url });
    await navigator.clipboard.writeText(text + '\n' + url);
    $('#toast').textContent = t('복사했어요. 친구에게 붙여 넣어 주세요.', 'Copied. Paste it to a friend.');
  } catch (e) { /* 사용자가 닫음 */ }
}
