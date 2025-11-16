
import { Level, ParticleType } from './types';

export const PARTICLE_CONFIG: { [key in ParticleType]: { color: string; symbol: string } } = {
  [ParticleType.Proton]: { color: 'bg-red-500', symbol: 'p+' },
  [ParticleType.Neutron]: { color: 'bg-gray-400', symbol: 'n' },
  [ParticleType.Electron]: { color: 'bg-blue-400', symbol: 'e-' },
};

export const LEVELS: Level[] = [
  {
    id: 'H',
    name: 'Hydrogen',
    vietnameseName: 'Hydro',
    symbol: 'H',
    target: { protons: 1, neutrons: 0, electrons: [1] },
    availableParticles: { proton: 2, neutron: 1, electron: 2 },
    unlocks: ['He'],
  },
  {
    id: 'He',
    name: 'Helium',
    vietnameseName: 'Heli',
    symbol: 'He',
    target: { protons: 2, neutrons: 2, electrons: [2] },
    availableParticles: { proton: 3, neutron: 3, electron: 3 },
    unlocks: ['C'],
  },
  {
    id: 'C',
    name: 'Carbon',
    vietnameseName: 'Cacbon',
    symbol: 'C',
    target: { protons: 6, neutrons: 6, electrons: [2, 4] },
    availableParticles: { proton: 7, neutron: 7, electron: 7 },
    unlocks: ['O'],
  },
  {
    id: 'O',
    name: 'Oxygen',
    vietnameseName: 'Oxi',
    symbol: 'O',
    target: { protons: 8, neutrons: 8, electrons: [2, 6] },
    availableParticles: { proton: 10, neutron: 10, electron: 10 },
  },
];
