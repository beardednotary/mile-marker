// The native side of Mile Marker.
//
// The game (mile-marker-v2.html) knows nothing about Capacitor or RevenueCat. It looks for
// one object, window.MMNative, and if it is there it uses it for two things:
//
//   storage    hydrate(keys) / persist(key, json) / forget(key)
//              iOS may clear a web view's localStorage when the phone is short of space.
//              Preferences (UserDefaults / SharedPreferences) is not cleared. Every write
//              the game makes is copied there, and copied back before the first screen.
//
//   the store  prices(ids) / owned() / buy(id) / restore()
//              RevenueCat in front of StoreKit and Play Billing.
//
//   reviews    review()   asks the OS for its rating sheet. The OS decides whether it shows
//                         (on iOS, at most three times a year), so this may do nothing.
//              rate()     opens the store's write-a-review page, for the link on the roads screen.
//
// This file is bundled by tools/build_www.js into www/native-bridge.js and loaded before
// the game's own script. In a browser it does nothing, and the game runs as the beta.

import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { App } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Purchases, PRODUCT_CATEGORY, PURCHASES_ERROR_CODE } from '@revenuecat/purchases-capacitor';
import { InAppReview } from '@capacitor-community/in-app-review';
import { SafeArea } from 'capacitor-plugin-safe-area';
import CONFIG from './store-config.json';

// One product opens every road. In RevenueCat it is attached to one entitlement, all_roads.
const ALL = 'com.dahvio.milemarker.allroutes';
const ENTITLEMENT = 'all_roads';
const APPLE_ID = '6838958997';
const RATE_URL = {
  ios: `itms-apps://apps.apple.com/app/id${APPLE_ID}?action=write-review`,
  android: 'market://details?id=com.dahvio.milemarker'
};

if (Capacitor.isNativePlatform()) {
  const platform = Capacitor.getPlatform();           // 'ios' | 'android'
  const apiKey = (CONFIG.revenuecat || {})[platform] || '';
  const storeReady = /^(appl|goog|test)_/.test(apiKey);
  let configured = null;                               // a promise, once started
  const products = {};                                 // id -> StoreProduct, from the last prices() call

  document.documentElement.classList.add('app', 'app-' + platform);

  function configure() {
    if (!storeReady) return Promise.reject(new Error('No RevenueCat key for ' + platform + ' in app/store-config.json'));
    if (!configured) configured = Purchases.configure({ apiKey });
    return configured;
  }

  // What a CustomerInfo says is owned, as the product ids the game knows.
  function ownedFrom(info) {
    const active = (info && info.entitlements && info.entitlements.active) || {};
    // Belt and braces: the raw purchase list, in case the entitlement was never attached.
    const bought = ((info && info.allPurchasedProductIdentifiers) || [])
      .concat(((info && info.nonSubscriptionTransactions) || []).map(t => t.productIdentifier));
    return (active[ENTITLEMENT] || bought.indexOf(ALL) >= 0) ? [ALL] : [];
  }

  async function loadProducts(ids) {
    await configure();
    const missing = ids.filter(id => !products[id]);
    if (missing.length) {
      const res = await Purchases.getProducts({ productIdentifiers: missing, type: PRODUCT_CATEGORY.NON_SUBSCRIPTION });
      (res.products || []).forEach(p => { products[p.identifier] = p; });
    }
  }

  window.MMNative = {
    platform,
    // false: no key in app/store-config.json. The game then runs as the beta (every road
    // open, nothing to pay), which is what a TestFlight test build should be.
    store: storeReady,

    // ── storage ──────────────────────────────────────────────────────────────
    // Native wins. If native has nothing for a key but the web view does (first run after
    // an update from a build without the bridge), the web view's copy is pushed up instead.
    async hydrate(keys) {
      await Promise.all(keys.map(async k => {
        try {
          const { value } = await Preferences.get({ key: k });
          if (value != null) { localStorage.setItem(k, value); return; }
          const local = localStorage.getItem(k);
          if (local != null) await Preferences.set({ key: k, value: local });
        } catch (e) { /* a key that will not read is a key the game starts without */ }
      }));
    },
    persist(key, json) { Preferences.set({ key, value: json }).catch(() => {}); },
    forget(key) { Preferences.remove({ key }).catch(() => {}); },

    // ── the store ────────────────────────────────────────────────────────────
    async prices(ids) {
      await loadProducts(ids);
      const out = {};
      ids.forEach(id => { if (products[id]) out[id] = products[id].priceString; });
      return out;
    },
    async owned() {
      await configure();
      const { customerInfo } = await Purchases.getCustomerInfo();
      return ownedFrom(customerInfo);
    },
    // Resolves true only when the store says the purchase went through.
    // A cancelled sheet is not an error; it is just false.
    async buy(id) {
      try {
        await loadProducts([id]);
        if (!products[id]) return false;
        const res = await Purchases.purchaseStoreProduct({ product: products[id] });
        return ownedFrom(res.customerInfo).indexOf(id) >= 0 || res.productIdentifier === id;
      } catch (e) {
        if (e && (e.userCancelled || e.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR)) return false;
        // Bought on another device, or before a reinstall: the store refuses to sell it twice.
        if (e && e.code === PURCHASES_ERROR_CODE.PRODUCT_ALREADY_PURCHASED_ERROR) {
          try { const r = await Purchases.restorePurchases(); return ownedFrom(r.customerInfo).indexOf(id) >= 0; } catch (e2) { return false; }
        }
        return false;
      }
    },
    async restore() {
      await configure();
      const { customerInfo } = await Purchases.restorePurchases();
      return ownedFrom(customerInfo);
    },

    // ── reviews ──────────────────────────────────────────────────────────────
    review() { return InAppReview.requestReview().catch(() => {}); },
    rate() { const u = RATE_URL[platform]; if (u) window.location.href = u; },

    // The game calls this when its first screen is drawn.
    ready() {
      SplashScreen.hide().catch(() => {});
      StatusBar.setStyle({ style: Style.Light }).catch(() => {});
    }
  };

  // The notch and the home bar, read from iOS itself. The game's CSS uses the larger of these
  // and env(safe-area-inset-*): on 1.0.1 (build 8) the web view reported a top inset of 0 and the
  // sign sat under the Dynamic Island. iOS only; Android lays the web view out inside its bars.
  if (platform === 'ios') {
    const applyInsets = data => {
      const i = (data && data.insets) || {}, root = document.documentElement.style;
      ['top', 'right', 'bottom', 'left'].forEach(k => root.setProperty(`--mm-safe-${k}`, (Number(i[k]) || 0) + 'px'));
    };
    SafeArea.getSafeAreaInsets().then(applyInsets).catch(() => {});
    SafeArea.addListener('safeAreaChanged', applyInsets).catch(() => {});
  }

  // If the game never gets as far as ready(), do not leave the splash up for ever.
  setTimeout(() => { SplashScreen.hide().catch(() => {}); }, 5000);

  // Android's back button: leave the app from the roads screen, otherwise go back to it.
  // Progress is saved at every scene, so nothing is lost either way.
  App.addListener('backButton', () => {
    const roads = document.getElementById('route-select');
    const main = document.getElementById('main-screen');
    const onRoads = roads && main && main.style.display !== 'none' && roads.style.display !== 'none';
    if (onRoads) App.exitApp(); else location.reload();
  });
}
