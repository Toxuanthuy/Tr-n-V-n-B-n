
export enum ParticleType {
  Proton = 'proton',
  Neutron = 'neutron',
  Electron = 'electron',
}

export interface AtomStructure {
  protons: number;
  neutrons: number;
  electrons: number[]; // Array represents electrons per shell, e.g., [2, 8]
}

export interface Level {
  id: string;
  name: string;
  symbol: string;
  target: AtomStructure;
  availableParticles: {
    [key in ParticleType]: number | 'infinite';
  };
  unlocks?: string[];
  vietnameseName: string;
}

export interface GameState {
  unlockedLevels: string[];
  score: number;
}

export type Screen = 'levelSelect' | 'game';
