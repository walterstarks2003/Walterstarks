import { useState, useRef, useCallback, useEffect } from 'react';
import { Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GAME_CONFIG, GamePhase } from '../constants/gameConfig';

export interface Position {
  x: number;
  y: number;
}

export interface GameLoopState {
  score: number;
  misses: number;
  phase: GamePhase;
  position: Position;
  startGame: () => void;
  handleTap: () => void;
  resetGame: () => void;
}

export function useGameLoop(): GameLoopState {
  const insets = useSafeAreaInsets();

  // --- Render state (drives re-renders) ---
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);
  const [phase, setPhase] = useState<GamePhase>('idle');
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });

  // --- Refs (stale-closure-safe; read inside setTimeout callbacks) ---
  const displayTimeRef = useRef(GAME_CONFIG.initialDisplayTime);
  const scoreRef = useRef(0);       // mirrors score state for use in callbacks
  const missesRef = useRef(0);      // mirrors misses state for use in callbacks
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTappedRef = useRef(false); // idempotency guard — prevents double-tap

  // Keep mirrors in sync
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { missesRef.current = misses; }, [misses]);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  // Calculate a random spawn position within the safe playfield
  const generatePosition = useCallback((): Position => {
    const { width, height } = Dimensions.get('window');
    const topBound =
      insets.top + GAME_CONFIG.hudHeight + GAME_CONFIG.spawnPaddingV;
    const bottomBound =
      insets.bottom + GAME_CONFIG.bannerHeight + GAME_CONFIG.spawnPaddingV;

    const safeW =
      width - GAME_CONFIG.characterSize - GAME_CONFIG.spawnPaddingH * 2;
    const safeH =
      height - GAME_CONFIG.characterSize - topBound - bottomBound;

    return {
      x: GAME_CONFIG.spawnPaddingH + Math.random() * Math.max(0, safeW),
      y: topBound + Math.random() * Math.max(0, safeH),
    };
  }, [insets]);

  // Make the villain appear and arm the miss timeout
  const spawnVillain = useCallback(() => {
    isTappedRef.current = false;
    setPosition(generatePosition());
    setPhase('visible');

    timeoutRef.current = setTimeout(() => {
      // Fires when display time expires — if not tapped, it's a miss
      if (!isTappedRef.current) {
        const newMisses = missesRef.current + 1;
        setMisses(newMisses);
        if (newMisses >= GAME_CONFIG.maxMisses) {
          setPhase('gameover');
        } else {
          setPhase('hiding');
        }
      }
    }, displayTimeRef.current);
  }, [generatePosition]);

  // React to phase changes for the hiding → respawn cycle
  useEffect(() => {
    if (phase === 'hiding') {
      const pause = GAME_CONFIG.popOutDuration + GAME_CONFIG.postHidePause;
      timeoutRef.current = setTimeout(spawnVillain, pause);
      return () => clearTimer();
    }
    if (phase === 'gameover') {
      clearTimer();
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  // spawnVillain and clearTimer intentionally omitted — both are stable refs
  // and including them would cause spurious re-runs when phase changes.

  const handleTap = useCallback(() => {
    if (isTappedRef.current) return; // double-tap guard
    isTappedRef.current = true;
    clearTimer();

    const newScore = scoreRef.current + 1;
    setScore(newScore);

    // Speed up every N taps
    if (newScore % GAME_CONFIG.displayTimeMilestone === 0) {
      displayTimeRef.current = Math.max(
        GAME_CONFIG.displayTimeFloor,
        displayTimeRef.current - GAME_CONFIG.displayTimeDecrement,
      );
    }

    setPhase('hiding');
  }, [clearTimer]);

  const startGame = useCallback(() => {
    clearTimer();
    setScore(0);
    setMisses(0);
    scoreRef.current = 0;
    missesRef.current = 0;
    displayTimeRef.current = GAME_CONFIG.initialDisplayTime;
    isTappedRef.current = false;
    spawnVillain();
  }, [clearTimer, spawnVillain]);

  const resetGame = useCallback(() => {
    clearTimer();
    setPhase('idle');
    setScore(0);
    setMisses(0);
    scoreRef.current = 0;
    missesRef.current = 0;
    displayTimeRef.current = GAME_CONFIG.initialDisplayTime;
    isTappedRef.current = false;
  }, [clearTimer]);

  // Cleanup on unmount
  useEffect(() => () => clearTimer(), []); // eslint-disable-line react-hooks/exhaustive-deps

  return { score, misses, phase, position, startGame, handleTap, resetGame };
}
