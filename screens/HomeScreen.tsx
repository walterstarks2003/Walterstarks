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

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const bounce = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Villain bounces up and down on the title screen
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, {
          toValue: -18,
          duration: 550,
          useNativeDriver: true,
        }),
        Animated.timing(bounce, {
          toValue: 0,
          duration: 550,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Button pulses to draw attention
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.05,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#FF6B35" />
      <View style={styles.container}>
        {/* Title */}
        <View style={styles.titleBlock}>
          <Text style={styles.titleLine1}>SMACK</Text>
          <Text style={styles.titleLine2}>THAT</Text>
        </View>

        {/* Animated villain */}
        <Animated.Text
          style={[styles.villain, { transform: [{ translateY: bounce }] }]}
        >
          🤡
        </Animated.Text>

        {/* Tagline */}
        <Text style={styles.tagline}>
          Tap the clown before he escapes!{'\n'}
          Miss 3 times and it's game over.
        </Text>

        {/* Play button */}
        <Animated.View style={{ transform: [{ scale: pulse }] }}>
          <TouchableOpacity
            style={styles.playButton}
            onPress={() => navigation.navigate('Game')}
            activeOpacity={0.85}
          >
            <Text style={styles.playButtonText}>PLAY</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Difficulty hint */}
        <Text style={styles.hint}>Gets faster every 5 taps 👀</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FF6B35',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 20,
  },
  titleBlock: {
    alignItems: 'center',
  },
  titleLine1: {
    fontSize: 80,
    fontWeight: '900',
    color: '#FFF',
    lineHeight: 76,
    letterSpacing: -3,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
  },
  titleLine2: {
    fontSize: 80,
    fontWeight: '900',
    color: '#FFE033',
    lineHeight: 76,
    letterSpacing: -3,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
  },
  villain: {
    fontSize: 100,
    lineHeight: 110,
  },
  tagline: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 22,
  },
  playButton: {
    backgroundColor: '#1A1A2E',
    paddingHorizontal: 72,
    paddingVertical: 20,
    borderRadius: 50,
  },
  playButtonText: {
    color: '#FFE033',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 4,
  },
  hint: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
});
