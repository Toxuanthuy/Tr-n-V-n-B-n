
import React, { useState, useCallback } from 'react';
import { GameState, Level, Screen } from './types';
import { LEVELS } from './constants';
import GameScreen from './components/GameScreen';
import LevelSelectScreen from './components/LevelSelectScreen';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(() => {
    try {
      const savedState = localStorage.getItem('atomicHunterState');
      if (savedState) {
        return JSON.parse(savedState);
      }
    } catch (error) {
      console.error("Failed to load game state from localStorage", error);
    }
    return { unlockedLevels: ['H'], score: 0 };
  });

  const [currentScreen, setCurrentScreen] = useState<Screen>('levelSelect');
  const [activeLevel, setActiveLevel] = useState<Level | null>(null);

  const saveGameState = useCallback((newGameState: GameState) => {
    setGameState(newGameState);
    try {
      localStorage.setItem('atomicHunterState', JSON.stringify(newGameState));
    } catch (error) {
      console.error("Failed to save game state to localStorage", error);
    }
  }, []);

  const handleStartLevel = (levelId: string) => {
    const level = LEVELS.find(l => l.id === levelId);
    if (level) {
      setActiveLevel(level);
      setCurrentScreen('game');
    }
  };

  const handleLevelComplete = useCallback((levelId: string, score: number) => {
    const level = LEVELS.find(l => l.id === levelId);
    if (level && level.unlocks) {
      setGameState(prev => {
        const newUnlockedLevels = new Set([...prev.unlockedLevels, ...level.unlocks]);
        const newState = {
          score: prev.score + score,
          unlockedLevels: Array.from(newUnlockedLevels),
        };
        saveGameState(newState);
        return newState;
      });
    } else {
       setGameState(prev => {
        const newState = { ...prev, score: prev.score + score };
        saveGameState(newState);
        return newState;
      });
    }
    setCurrentScreen('levelSelect');
    setActiveLevel(null);
  }, [saveGameState]);

  const handleExitGame = () => {
    setCurrentScreen('levelSelect');
    setActiveLevel(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 text-white p-4 sm:p-6 lg:p-8 flex flex-col items-center">
        <header className="w-full max-w-7xl text-center mb-8">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter text-cyan-300 drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">
                ⚛️ Atomic Hunter
            </h1>
            <p className="text-lg text-gray-300 mt-2">Score: {gameState.score}</p>
        </header>
        <main className="w-full max-w-7xl flex-grow">
            {currentScreen === 'levelSelect' && (
                <LevelSelectScreen 
                    unlockedLevels={gameState.unlockedLevels} 
                    onStartLevel={handleStartLevel}
                />
            )}
            {currentScreen === 'game' && activeLevel && (
                <GameScreen 
                    level={activeLevel}
                    onLevelComplete={handleLevelComplete}
                    onExit={handleExitGame}
                />
            )}
        </main>
    </div>
  );
};

export default App;
