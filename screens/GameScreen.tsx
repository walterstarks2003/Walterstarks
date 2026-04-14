import React, { useEffect } from 'react';
import { View, StyleSheet, Platform, StatusBar } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useGameLoop } from '../hooks/useGameLoop';
import { Character } from '../components/Character';
import { ScoreHUD } from '../components/ScoreHUD';
import { GAME_CONFIG } from '../constants/gameConfig';

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;

const bannerAdUnitId =
  Platform.OS === 'ios'
    ? GAME_CONFIG.adUnits.ios.banner
    : GAME_CONFIG.adUnits.android.banner;

export function GameScreen({ navigation }: Props) {
  const { score, misses, phase, position, startGame, handleTap } =
    useGameLoop();

  // Kick off the game as soon as the screen mounts
  useEffect(() => {
    startGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Navigate to GameOver when the game ends
  useEffect(() => {
    if (phase === 'gameover') {
      // Short delay so the final pop-out animation can finish
      const t = setTimeout(() => {
        navigation.replace('GameOver', { score });
      }, 350);
      return () => clearTimeout(t);
    }
  }, [phase, score, navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="rgba(0,0,0,0.75)" />

      {/* Score / lives HUD */}
      <ScoreHUD score={score} misses={misses} />

      {/* Game arena — villain spawns here */}
      <View style={styles.arena}>
        <Character phase={phase} position={position} onTap={handleTap} />
      </View>

      {/* Bottom banner ad — fixed height reserved even while loading */}
      <View style={styles.adContainer}>
        <BannerAd
          unitId={bannerAdUnitId}
          size={BannerAdSize.BANNER}
          requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A2E',
  },
  arena: {
    flex: 1,
    // Character uses position:'absolute' inside here
  },
  adContainer: {
    height: GAME_CONFIG.bannerHeight,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
  },
});
