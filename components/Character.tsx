import React, { useEffect, useRef } from 'react';
import {
  Animated,
  TouchableWithoutFeedback,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { GAME_CONFIG, GamePhase } from '../constants/gameConfig';

interface CharacterProps {
  phase: GamePhase;
  position: { x: number; y: number };
  onTap: () => void;
}

const SPRING_CONFIG = {
  tension: 180,
  friction: 6,
  useNativeDriver: true,
};

export function Character({ phase, position, onTap }: CharacterProps) {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const wobble = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (phase === 'visible') {
      // Reset before animating in (handles re-spawn without flicker)
      scale.setValue(0);
      opacity.setValue(0);

      // Pop-in: bouncy spring scale + fast fade in + idle wobble
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, ...SPRING_CONFIG }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 80,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Idle wobble loop while visible
        Animated.loop(
          Animated.sequence([
            Animated.timing(wobble, {
              toValue: 1,
              duration: 160,
              useNativeDriver: true,
            }),
            Animated.timing(wobble, {
              toValue: -1,
              duration: 160,
              useNativeDriver: true,
            }),
            Animated.timing(wobble, {
              toValue: 0,
              duration: 160,
              useNativeDriver: true,
            }),
          ]),
        ).start();
      });
    }

    if (phase === 'hiding') {
      wobble.stopAnimation();
      wobble.setValue(0);

      Animated.parallel([
        Animated.timing(scale, {
          toValue: 0,
          duration: GAME_CONFIG.popOutDuration,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: GAME_CONFIG.popOutDuration,
          useNativeDriver: true,
        }),
      ]).start();
    }

    if (phase === 'idle' || phase === 'gameover') {
      wobble.stopAnimation();
      wobble.setValue(0);
      scale.setValue(0);
      opacity.setValue(0);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Don't render at all when idle or game over
  if (phase === 'idle' || phase === 'gameover') return null;

  const rotate = wobble.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-8deg', '0deg', '8deg'],
  });

  return (
    <TouchableWithoutFeedback onPress={onTap} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
      <Animated.View
        style={[
          styles.container,
          {
            left: position.x,
            top: position.y,
            opacity,
            transform: [{ scale }, { rotate }],
          },
        ]}
      >
        {/* The absurd villain */}
        <Text style={styles.emoji}>🤡</Text>

        {/* Flavour badge — adds to the absurdity */}
        <View style={styles.badge}>
          <Text style={styles.badgeText}>SMACK ME</Text>
        </View>

        {/* Shadow blob for depth */}
        <View style={styles.shadow} />
      </Animated.View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: GAME_CONFIG.characterSize,
    height: GAME_CONFIG.characterSize + 20, // extra for badge
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  emoji: {
    fontSize: 62,
    lineHeight: 68,
    textAlign: 'center',
  },
  badge: {
    backgroundColor: '#FF3B30',
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 2,
    marginTop: -4,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  shadow: {
    position: 'absolute',
    bottom: -6,
    width: 50,
    height: 10,
    borderRadius: 25,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
});
