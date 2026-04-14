import { useState, useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import {
  InterstitialAd,
  AdEventType,
  BannerAdSize,
} from 'react-native-google-mobile-ads';
import { GAME_CONFIG } from '../constants/gameConfig';

const adUnits =
  Platform.OS === 'ios' ? GAME_CONFIG.adUnits.ios : GAME_CONFIG.adUnits.android;

export function useAdMob() {
  const [interstitialLoaded, setInterstitialLoaded] = useState(false);

  // Stable ref — one interstitial instance per hook lifecycle
  const interstitialRef = useRef(
    InterstitialAd.createForAdRequest(adUnits.interstitial, {
      requestNonPersonalizedAdsOnly: true,
    }),
  );

  useEffect(() => {
    const ad = interstitialRef.current;

    const unsubLoaded = ad.addAdEventListener(AdEventType.LOADED, () => {
      setInterstitialLoaded(true);
    });

    const unsubClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
      // Pre-load next interstitial immediately after the current one closes
      setInterstitialLoaded(false);
      ad.load();
    });

    // Start loading as soon as the hook mounts
    ad.load();

    return () => {
      unsubLoaded();
      unsubClosed();
    };
  }, []);

  const showInterstitial = () => {
    if (interstitialLoaded) {
      interstitialRef.current.show();
    }
  };

  return {
    bannerAdUnitId: adUnits.banner,
    bannerSize: BannerAdSize.BANNER,
    showInterstitial,
    interstitialLoaded,
  };
}
