export const GAME_CONFIG = {
  // --- Timing (ms) ---
  initialDisplayTime: 1500,   // how long the villain stays visible on first spawn
  displayTimeDecrement: 100,  // how much faster each milestone reduces display time
  displayTimeMilestone: 5,    // tap count interval that triggers a speed increase
  displayTimeFloor: 400,      // minimum display time; never goes below this

  // --- Difficulty ---
  maxMisses: 3,               // miss count that ends the game

  // --- Animation durations (ms) ---
  popInDuration: 300,         // spring config reference (used by Character)
  popOutDuration: 200,        // Animated.timing duration for pop-out
  postHidePause: 150,         // gap between hide finishing and next spawn

  // --- Layout (px) ---
  characterSize: 90,          // width + height of the villain tap target
  hudHeight: 80,              // top HUD bar height reserved for score/lives
  bannerHeight: 60,           // bottom banner ad container height
  spawnPaddingH: 24,          // horizontal padding from screen edges
  spawnPaddingV: 16,          // vertical padding inside safe spawn zone

  // --- Google AdMob test IDs ---
  // These are Google's official test unit IDs — safe to commit, never real revenue
  adUnits: {
    android: {
      banner: 'ca-app-pub-3940256099942544/6300978111',
      interstitial: 'ca-app-pub-3940256099942544/1033173712',
    },
    ios: {
      banner: 'ca-app-pub-3940256099942544/2934735716',
      interstitial: 'ca-app-pub-3940256099942544/4411468910',
    },
  },
} as const;

export type GamePhase = 'idle' | 'visible' | 'hiding' | 'gameover';
