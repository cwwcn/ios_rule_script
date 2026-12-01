const splashOrPopup = /^https?:\/\/helper\.2bulu\.com\/(?:getSplash|getPopInfo)(?:\?.*)?$/;
const adConfig = /^https:\/\/helper\.2bulu\.com\/adConfig\/get(?:\?.*)?$/;
const entranceConfig = /^https:\/\/helper\.2bulu\.com\/getAppEntranceConfig(?:\?.*)?$/;
const homeConfig = /^https:\/\/helper\.2bulu\.com\/v9\/home\/indexConfig(?:\?.*)?$/;
const userModules = /^https:\/\/helper\.2bulu\.com\/promote\/getAppUserModule(?:\?.*)?$/;

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function disableAdConfig(data) {
  if (!isObject(data)) return false;

  let changed = false;
  if (data.homeIconAdEnabled === true) {
    data.homeIconAdEnabled = false;
    changed = true;
  }
  for (const ad of [data.splashAd, data.interstitialAd]) {
    if (!isObject(ad)) continue;
    if (ad.on === true) {
      ad.on = false;
      changed = true;
    }
    if (typeof ad.dailyMaxDisplayCount === 'number' && ad.dailyMaxDisplayCount > 0) {
      ad.dailyMaxDisplayCount = 0;
      changed = true;
    }
    if (Array.isArray(ad.adList) && ad.adList.length) {
      ad.adList = [];
      changed = true;
    }
    if (ad.hotStart?.on === true) {
      ad.hotStart.on = false;
      changed = true;
    }
  }
  return changed;
}

function disableEntranceAds(payload) {
  if (typeof payload?.configData !== 'string') return false;

  let config;
  try {
    config = JSON.parse(payload.configData);
  } catch {
    return false;
  }
  if (!isObject(config)) return false;

  let changed = false;
  if (Array.isArray(config.adsConfig) && config.adsConfig.length) {
    config.adsConfig = [];
    changed = true;
  }
  if (typeof config.adIntertitialDayDisplayedMaxCount === 'number' && config.adIntertitialDayDisplayedMaxCount > 0) {
    config.adIntertitialDayDisplayedMaxCount = 0;
    changed = true;
  }
  if (changed) payload.configData = JSON.stringify(config);
  return changed;
}

function removeShopFromHome(data) {
  if (!Array.isArray(data?.sections)) return false;
  const sections = data.sections.filter(section => section?.code !== 'GEAR');
  if (sections.length === data.sections.length) return false;
  data.sections = sections;
  return true;
}

function removeShopFromUserModules(groups) {
  if (!Array.isArray(groups)) return false;
  let changed = false;
  for (const group of groups) {
    if (!Array.isArray(group?.items)) continue;
    const items = group.items.filter(item => item?.name !== '两步路商城');
    if (items.length === group.items.length) continue;
    group.items = items;
    changed = true;
  }
  return changed;
}

function rewrite(url, body) {
  if (splashOrPopup.test(url)) {
    return { status: 'HTTP/1.1 404 Not Found', headers: { 'Cache-Control': 'no-store' } };
  }

  if (typeof body !== 'string' || !body) return {};

  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    return {};
  }

  const data = payload?.data;
  if (adConfig.test(url) && disableAdConfig(data)) {
    return { body: JSON.stringify(payload) };
  }
  if (entranceConfig.test(url) && disableEntranceAds(payload)) {
    return { body: JSON.stringify(payload) };
  }
  if (homeConfig.test(url) && removeShopFromHome(data)) {
    return { body: JSON.stringify(payload) };
  }
  if (userModules.test(url) && removeShopFromUserModules(data)) {
    return { body: JSON.stringify(payload) };
  }
  return {};
}

$done(rewrite($request.url, typeof $response === 'undefined' ? undefined : $response.body));
