import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GAME_CONFIG } from '../constants/gameConfig';

interface ScoreHUDProps {
  score: number;
  misses: number;
}

export function ScoreHUD({ score, misses }: ScoreHUDProps) {
  const insets = useSafeAreaInsets();

  // ❤️ = life remaining, 🖤 = life lost
  const hearts = Array.from({ length: GAME_CONFIG.maxMisses }, (_, i) =>
    i < GAME_CONFIG.maxMisses - misses ? '❤️' : '🖤',
  );

  return (
    <View style={[styles.hud, { paddingTop: insets.top + 8 }]}>
      <View style={styles.scoreBlock}>
        <Text style={styles.label}>SCORE</Text>
        <Text style={styles.scoreValue}>{score}</Text>
      </View>

      <View style={styles.livesBlock}>
        <Text style={styles.label}>LIVES</Text>
        <Text style={styles.hearts}>{hearts.join(' ')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hud: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    height: GAME_CONFIG.hudHeight + 20, // extra for safe area top
  },
  scoreBlock: {
    alignItems: 'flex-start',
  },
  livesBlock: {
    alignItems: 'flex-end',
  },
  label: {
    color: '#888',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  scoreValue: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '900',
    lineHeight: 38,
  },
  hearts: {
    fontSize: 18,
    lineHeight: 22,
  },
});
