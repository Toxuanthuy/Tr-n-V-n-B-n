
import React from 'react';
import { LEVELS } from '../constants';
import { Lock, PlayCircle } from 'lucide-react';

interface LevelSelectScreenProps {
  unlockedLevels: string[];
  onStartLevel: (levelId: string) => void;
}

const LevelSelectScreen: React.FC<LevelSelectScreenProps> = ({ unlockedLevels, onStartLevel }) => {
  return (
    <div className="w-full max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-center mb-8 text-amber-300">Chọn một Nguyên tử để Chế tạo</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {LEVELS.map(level => {
          const isUnlocked = unlockedLevels.includes(level.id);
          return (
            <button
              key={level.id}
              onClick={() => isUnlocked && onStartLevel(level.id)}
              disabled={!isUnlocked}
              className={`p-6 rounded-xl text-center transition-all duration-300 transform 
                ${isUnlocked 
                  ? 'bg-gray-800 hover:bg-cyan-800 hover:-translate-y-1 shadow-lg hover:shadow-cyan-500/50 cursor-pointer' 
                  : 'bg-gray-900 shadow-inner cursor-not-allowed opacity-60'
                }`}
            >
              <div className="text-5xl font-black text-cyan-400">{level.symbol}</div>
              <div className="text-xl font-bold mt-2 text-white">{level.vietnameseName}</div>
              <div className="text-sm text-gray-400">{level.name}</div>
              <div className="mt-4 flex justify-center items-center">
                {isUnlocked 
                  ? <PlayCircle className="text-green-400" size={24} />
                  : <Lock className="text-red-400" size={24} />
                }
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default LevelSelectScreen;
