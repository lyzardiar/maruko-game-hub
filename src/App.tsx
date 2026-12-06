import React, { useCallback, useEffect, useState } from 'react';
import { HubHome } from './components/HubHome';
import { StickerDrawer } from './components/StickerDrawer';
import { soundEngine } from './core/sound';
import { loadProgress, recordMatchResult, saveProgress } from './core/storage';
import type { CardThemeId, PlayerProgress } from './core/types';
import { TractorGame } from './games/tractor/TractorGame';

export const App: React.FC = () => {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<CardThemeId>(() => loadProgress().favoriteTheme);
  const [stickersOpen, setStickersOpen] = useState(false);

  useEffect(() => {
    soundEngine.setEnabled(progress.soundEnabled);
  }, [progress.soundEnabled]);

  const handleToggleSound = useCallback(() => {
    setProgress((prev) => {
      const next = { ...prev, soundEnabled: !prev.soundEnabled };
      soundEngine.setEnabled(next.soundEnabled);
      saveProgress(next);
      if (next.soundEnabled) soundEngine.playClick();
      return next;
    });
  }, []);

  const handleSelectGame = useCallback((gameId: string, presetTheme?: CardThemeId) => {
    if (presetTheme) {
      setSelectedTheme(presetTheme);
    }
    setActiveGameId(gameId);
  }, []);

  const handleMatchFinish = useCallback(
    (outcome: { won: boolean; theme: CardThemeId; maxSingleHaul: number }) => {
      const latest = loadProgress();
      const res = recordMatchResult(latest, outcome);
      setProgress(res.next);
      return { newlyUnlocked: res.newlyUnlocked, earnedStars: res.earnedStars };
    },
    []
  );

  if (activeGameId === 'tractor') {
    return (
      <TractorGame
        playerName={progress.playerName}
        initialTheme={selectedTheme}
        soundEnabled={progress.soundEnabled}
        onToggleSound={handleToggleSound}
        onExit={() => setActiveGameId(null)}
        onMatchFinish={handleMatchFinish}
      />
    );
  }

  return (
    <>
      <HubHome
        progress={progress}
        onSelectGame={handleSelectGame}
        onToggleSound={handleToggleSound}
        onOpenStickers={() => setStickersOpen(true)}
      />
      <StickerDrawer
        open={stickersOpen}
        progress={progress}
        onClose={() => setStickersOpen(false)}
      />
    </>
  );
};

export default App;
