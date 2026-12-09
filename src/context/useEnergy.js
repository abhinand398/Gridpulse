import { createContext, useContext } from 'react';

export const EnergyContext = createContext(null);

export function useEnergy() {
  const ctx = useContext(EnergyContext);
  if (!ctx) {
    throw new Error('useEnergy must be used within an EnergyProvider');
  }
  return ctx;
}
