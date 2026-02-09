
export interface Molecule {
  id: string;
  name: string;
  smiles?: string;
  formula?: string;
  type: 'reactant' | 'reagent' | 'product' | 'intermediate';
  svgPath?: string;
}

export interface ArrowData {
  from: { x: number; y: number };
  to: { x: number; y: number };
  curved?: boolean;
}

export interface QuantumMetadata {
  homoEnergy: number; // in eV
  lumoEnergy: number; // in eV
  orbitalSymmetry: string; // e.g. "Symmetric", "Antisymmetric"
  dipoleMoment: number; // in Debye
  wavefunctionNote: string;
}

export interface ReactionStep {
  title: string;
  description: string;
  explanation: string;
  arrows: ArrowData[];
  activeAtoms?: string[]; 
  quantum?: QuantumMetadata;
}

export interface ReactionResult {
  fullMechanism: string;
  steps: ReactionStep[];
  products: Molecule[];
  energyProfile?: number[];
  safetyNotes: string;
  complexity: 'Standard' | 'Advanced' | 'Mastery';
  keyTakeaway: string;
  quantumOverview: string;
}

export enum LabMode {
  EXPLORE = 'EXPLORE',
  BENZENE_SPECIAL = 'BENZENE_SPECIAL',
  AI_SOLVER = 'AI_SOLVER'
}

export type SimSpeed = 'slow' | 'normal' | 'instant';

export type ReactionCategory = 'EAS' | 'Reductions' | 'Oxidations' | 'Nitrogen & Diazonium' | 'Sidechain' | 'Protection';
