
import React, { useState, useCallback, useMemo } from 'react';
import { Level, ParticleType } from '../types';
import { PARTICLE_CONFIG } from '../constants';
import { getAtomInfo } from '../services/geminiService';
import { Info, X, CheckCircle, XCircle } from 'lucide-react';

interface GameScreenProps {
  level: Level;
  onLevelComplete: (levelId: string, score: number) => void;
  onExit: () => void;
}

type PlacedParticles = {
  nucleus: ParticleType[];
  shells: ParticleType[][];
};

const Particle: React.FC<{ type: ParticleType; onDragStart: (e: React.DragEvent<HTMLDivElement>) => void }> = ({ type, onDragStart }) => {
  const config = PARTICLE_CONFIG[type];
  return (
    <div
      draggable
      onDragStart={onDragStart}
      className={`w-12 h-12 md:w-16 md:h-16 rounded-full ${config.color} flex items-center justify-center text-white font-bold text-lg cursor-grab active:cursor-grabbing shadow-lg transition-transform hover:scale-110`}
    >
      {config.symbol}
    </div>
  );
};

const GameScreen: React.FC<GameScreenProps> = ({ level, onLevelComplete, onExit }) => {
  const initialShells = Array.from({ length: level.target.electrons.length }, () => []);
  const [placed, setPlaced] = useState<PlacedParticles>({ nucleus: [], shells: initialShells });
  const [result, setResult] = useState<'correct' | 'incorrect' | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isLoadingInfo, setIsLoadingInfo] = useState(false);

  const availableParticles = useMemo(() => {
    const counts = { ...level.availableParticles };
    placed.nucleus.forEach(p => {
      if (counts[p] !== 'infinite' && counts[p] > 0) (counts[p] as number)--;
    });
    placed.shells.flat().forEach(p => {
      if (counts[p] !== 'infinite' && counts[p] > 0) (counts[p] as number)--;
    });
    return counts;
  }, [placed, level.availableParticles]);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, type: ParticleType) => {
    e.dataTransfer.setData('particleType', type);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, target: 'nucleus' | 'shell', shellIndex?: number) => {
    e.preventDefault();
    const particleType = e.dataTransfer.getData('particleType') as ParticleType;
    if (!particleType) return;

    setPlaced(current => {
      const newPlaced = JSON.parse(JSON.stringify(current));
      if (target === 'nucleus') {
        if(particleType === ParticleType.Proton || particleType === ParticleType.Neutron) {
          newPlaced.nucleus.push(particleType);
        }
      } else if (target === 'shell' && shellIndex !== undefined) {
         if(particleType === ParticleType.Electron) {
           newPlaced.shells[shellIndex].push(particleType);
         }
      }
      return newPlaced;
    });
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };
  
  const handleCheckAnswer = useCallback(() => {
    const protonCount = placed.nucleus.filter(p => p === ParticleType.Proton).length;
    const neutronCount = placed.nucleus.filter(p => p === ParticleType.Neutron).length;
    const electronShellCounts = placed.shells.map(shell => shell.filter(p => p === ParticleType.Electron).length);

    const isCorrect = 
      protonCount === level.target.protons &&
      neutronCount === level.target.neutrons &&
      JSON.stringify(electronShellCounts) === JSON.stringify(level.target.electrons);
    
    setResult(isCorrect ? 'correct' : 'incorrect');
  }, [placed, level.target]);

  const handleReset = () => {
    setPlaced({ nucleus: [], shells: initialShells });
  };
  
  const handleShowInfo = async () => {
    setIsLoadingInfo(true);
    const infoText = await getAtomInfo(level.name, level.vietnameseName);
    setInfo(infoText);
    setIsLoadingInfo(false);
  };

  const ResultModal: React.FC<{ result: 'correct' | 'incorrect' }> = ({ result }) => (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-8 text-center shadow-2xl max-w-sm w-full mx-4">
        {result === 'correct' ? (
          <>
            <CheckCircle className="mx-auto w-16 h-16 text-green-400 mb-4" />
            <h2 className="text-3xl font-bold text-green-300">Chính xác!</h2>
            <p className="text-gray-300 mt-2">Bạn đã chế tạo thành công nguyên tử {level.vietnameseName}!</p>
            <button
              onClick={() => onLevelComplete(level.id, 100)}
              className="mt-6 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-6 rounded-lg transition-colors"
            >
              Tiếp tục
            </button>
          </>
        ) : (
          <>
            <XCircle className="mx-auto w-16 h-16 text-red-400 mb-4" />
            <h2 className="text-3xl font-bold text-red-300">Chưa đúng rồi!</h2>
            <p className="text-gray-300 mt-2">Hãy kiểm tra lại cấu trúc và thử lại nhé.</p>
            <button
              onClick={() => setResult(null)}
              className="mt-6 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-6 rounded-lg transition-colors"
            >
              Thử lại
            </button>
          </>
        )}
      </div>
    </div>
  );
  
   const InfoModal: React.FC = () => (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg p-6 text-left shadow-2xl max-w-md w-full relative">
        <h3 className="text-2xl font-bold text-cyan-300 mb-4">Thông tin về {level.vietnameseName}</h3>
        <p className="text-gray-300 whitespace-pre-wrap">{info}</p>
        <button
          onClick={() => setInfo(null)}
          className="absolute top-3 right-3 text-gray-400 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="w-full flex flex-col lg:flex-row gap-8 items-start">
      {result && <ResultModal result={result} />}
      {info && <InfoModal />}
      
      {/* Particle Pantry */}
      <div className="w-full lg:w-1/4 bg-gray-800/50 p-4 rounded-xl shadow-lg order-2 lg:order-1">
        <h2 className="text-2xl font-bold text-center mb-4 text-amber-300">Kho Hạt</h2>
        <div className="grid grid-cols-3 gap-4">
          {(Object.keys(PARTICLE_CONFIG) as ParticleType[]).map(type => (
            <div key={type} className="flex flex-col items-center gap-2">
              <Particle type={type} onDragStart={(e) => handleDragStart(e, type)} />
              <span className="font-bold text-xl">{availableParticles[type]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Atom Builder */}
      <div className="w-full lg:w-1/2 flex-grow flex items-center justify-center order-1 lg:order-2">
         <div className="relative w-full max-w-md aspect-square">
            {level.target.electrons.map((_, i, arr) => (
                <div 
                    key={i}
                    onDrop={(e) => handleDrop(e, 'shell', i)}
                    onDragOver={handleDragOver}
                    className="absolute inset-0 border-2 border-dashed border-cyan-500/50 rounded-full flex items-center justify-center transition-colors hover:bg-cyan-500/10"
                    style={{ 
                        transform: `scale(${(i + 1.5) / (arr.length + 1)})`,
                        zIndex: 10 - i,
                    }}
                >
                  <div className="flex flex-wrap gap-2 items-center justify-center w-full h-full p-2 relative">
                    {placed.shells[i].map((p, idx) => {
                       const angle = (idx / placed.shells[i].length) * 2 * Math.PI;
                       const radius = '45%';
                       return (
                         <div key={idx} className={`w-6 h-6 rounded-full ${PARTICLE_CONFIG[p].color} absolute`} style={{ top: `calc(50% - 12px + ${radius} * ${Math.sin(angle)})`, left: `calc(50% - 12px + ${radius} * ${Math.cos(angle)})` }}></div>
                       );
                    })}
                  </div>
                </div>
            ))}

            <div 
                onDrop={(e) => handleDrop(e, 'nucleus')}
                onDragOver={handleDragOver}
                className="absolute bg-gray-700/50 rounded-full flex items-center justify-center transition-colors hover:bg-gray-600/50"
                style={{ 
                    width: '30%', 
                    height: '30%',
                    top: '35%',
                    left: '35%',
                    zIndex: 20,
                 }}
            >
                <div className="flex flex-wrap gap-1 p-1 justify-center items-center">
                    {placed.nucleus.map((p, i) => (
                        <div key={i} className={`w-4 h-4 rounded-full ${PARTICLE_CONFIG[p].color}`}></div>
                    ))}
                </div>
            </div>
        </div>
      </div>
      
      {/* Controls and Info */}
      <div className="w-full lg:w-1/4 bg-gray-800/50 p-4 rounded-xl shadow-lg order-3">
        <h2 className="text-2xl font-bold text-center mb-2 text-amber-300">Nhiệm vụ</h2>
        <p className="text-center text-xl font-semibold mb-4">Chế tạo: {level.vietnameseName} ({level.symbol})</p>
        <div className="flex flex-col gap-3">
            <button onClick={handleCheckAnswer} className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg transition-all transform hover:scale-105">Kiểm tra</button>
            <button onClick={handleReset} className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded-lg transition-all transform hover:scale-105">Làm lại</button>
            <button onClick={handleShowInfo} className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-lg transition-all transform hover:scale-105 flex items-center justify-center gap-2" disabled={isLoadingInfo}>
                {isLoadingInfo ? 'Đang tải...' : <><Info size={20}/> Thông tin</>}
            </button>
            <button onClick={onExit} className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-4 rounded-lg transition-all transform hover:scale-105">Thoát</button>
        </div>
      </div>
    </div>
  );
};

export default GameScreen;
