import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Animated,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useAdMob } from '../hooks/useAdMob';

type Props = NativeStackScreenProps<RootStackParamList, 'GameOver'>;

export function GameOverScreen({ navigation, route }: Props) {
  const { score } = route.params;
  const { showInterstitial, interstitialLoaded } = useAdMob();

  // Score count-up animation
  const animScore = useRef(new Animated.Value(0)).current;
  const scaleIn = useRef(new Animated.Value(0.4)).current;
  const opacityIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.spring(scaleIn, {
        toValue: 1,
        tension: 140,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(opacityIn, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Show interstitial as soon as it loads (fires automatically after ~1-2s)
  useEffect(() => {
    if (interstitialLoaded) {
      showInterstitial();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interstitialLoaded]);

  const handlePlayAgain = () => {
    navigation.replace('Game');
  };

  const handleHome = () => {
    navigation.navigate('Home');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />
      <Animated.View
        style={[
          styles.container,
          { opacity: opacityIn, transform: [{ scale: scaleIn }] },
        ]}
      >
        {/* Game Over label */}
        <Text style={styles.gameOverLabel}>GAME{'\n'}OVER</Text>

        {/* Defeated villain */}
        <Text style={styles.villain}>🤡</Text>
        <Text style={styles.villainCaption}>He got away…</Text>

        {/* Score display */}
        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>YOUR SCORE</Text>
          <Text style={styles.scoreValue}>{score}</Text>
          {score > 0 && (
            <Text style={styles.scoreNote}>
              {score < 5
                ? 'Keep trying!'
                : score < 15
                ? 'Not bad!'
                : score < 30
                ? 'Impressive!'
                : 'LEGEND! 🏆'}
            </Text>
          )}
        </View>

        {/* Actions */}
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handlePlayAgain}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryButtonText}>PLAY AGAIN</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleHome}
          activeOpacity={0.7}
        >
          <Text style={styles.secondaryButtonText}>HOME</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#1A1A2E',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  gameOverLabel: {
    fontSize: 58,
    fontWeight: '900',
    color: '#FF3B30',
    textAlign: 'center',
    lineHeight: 54,
    letterSpacing: -2,
    textShadowColor: 'rgba(255,59,48,0.3)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 12,
  },
  villain: {
    fontSize: 88,
    lineHeight: 96,
  },
  villainCaption: {
    color: '#555',
    fontSize: 14,
    fontStyle: 'italic',
    marginTop: -8,
  },
  scoreCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 20,
    paddingHorizontal: 48,
    paddingVertical: 20,
    alignItems: 'center',
    width: '100%',
    marginVertical: 8,
  },
  scoreLabel: {
    color: '#666',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.5,
    marginBottom: 4,
  },
  scoreValue: {
    color: '#FFF',
    fontSize: 80,
    fontWeight: '900',
    lineHeight: 86,
  },
  scoreNote: {
    color: '#FFE033',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
  primaryButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 64,
    paddingVertical: 18,
    borderRadius: 50,
    width: '100%',
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 2,
  },
  secondaryButton: {
    paddingHorizontal: 40,
    paddingVertical: 12,
  },
  secondaryButtonText: {
    color: '#555',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1,
  },
});
