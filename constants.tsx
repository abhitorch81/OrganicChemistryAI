
import React from 'react';
import { ReactionCategory } from './types';

export interface Reagent {
  id: string;
  name: string;
  action: string;
  category: ReactionCategory;
}

export const REAGENTS: Reagent[] = [
  // 1. Electrophilic Aromatic Substitution (EAS)
  { id: 'nitration', name: 'HNO3 / H2SO4', action: 'Nitration', category: 'EAS' },
  { id: 'bromination', name: 'Br2 / FeBr3', action: 'Bromination', category: 'EAS' },
  { id: 'chlorination', name: 'Cl2 / AlCl3', action: 'Chlorination', category: 'EAS' },
  { id: 'sulfonation', name: 'SO3 / H2SO4', action: 'Sulfonation', category: 'EAS' },
  { id: 'fc-alkylation', name: 'R-Cl / AlCl3', action: 'F-C Alkylation', category: 'EAS' },
  { id: 'fc-acylation', name: 'R-COCl / AlCl3', action: 'F-C Acylation', category: 'EAS' },

  // 2. Reductions
  { id: 'clemmensen', name: 'Zn(Hg) / HCl', action: 'Clemmensen Red.', category: 'Reductions' },
  { id: 'wolff-kishner', name: 'H2NNH2 / KOH / ∆', action: 'Wolff-Kishner Red.', category: 'Reductions' },
  { id: 'nitro-red', name: 'Sn / HCl (or H2/Pd)', action: 'Nitro to Amine', category: 'Reductions' },

  // 3. Oxidations
  { id: 'baeyer-villiger', name: 'mCPBA', action: 'Baeyer-Villiger', category: 'Oxidations' },
  { id: 'kmno4-ox', name: 'KMnO4 / H+ / ∆', action: 'Sidechain Oxidation', category: 'Oxidations' },

  // 4. Nitrogen & Diazonium
  { id: 'diazotization', name: 'NaNO2 / HCl (0°C)', action: 'Diazotization', category: 'Nitrogen & Diazonium' },
  { id: 'sandmeyer-cl', name: 'CuCl', action: 'Sandmeyer (Cl)', category: 'Nitrogen & Diazonium' },
  { id: 'sandmeyer-br', name: 'CuBr', action: 'Sandmeyer (Br)', category: 'Nitrogen & Diazonium' },
  { id: 'sandmeyer-cn', name: 'CuCN', action: 'Sandmeyer (CN)', category: 'Nitrogen & Diazonium' },
  { id: 'schiemann', name: 'HBF4 / ∆', action: 'Schiemann (F)', category: 'Nitrogen & Diazonium' },
  { id: 'sandmeyer-oh', name: 'H2O / ∆', action: 'Diazonium to Phenol', category: 'Nitrogen & Diazonium' },
  { id: 'sandmeyer-h', name: 'H3PO2', action: 'Deamination', category: 'Nitrogen & Diazonium' },
  { id: 'ki-diazo', name: 'KI', action: 'Diazonium to Iodide', category: 'Nitrogen & Diazonium' },

  // 5. Sidechain & Others
  { id: 'benzylic-br', name: 'NBS / hν', action: 'Benzylic Bromination', category: 'Sidechain' },
  { id: 'desulfonylation', name: 'H2SO4 / Steam', action: 'Desulfonylation', category: 'Sidechain' },

  // 6. Protection
  { id: 'amine-prot', name: 'Ac2O / Pyridine', action: 'Amine Protection', category: 'Protection' },
  { id: 'amine-deprot', name: 'H3O+ / ∆', action: 'Amide Hydrolysis', category: 'Protection' },
];

export const BENZENE_SVG = (
  <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-cyan-400 stroke-[2.5]">
    <polygon points="50,10 85,30 85,70 50,90 15,70 15,30" />
    <circle cx="50" cy="50" r="22" className="stroke-cyan-400/50 stroke-dasharray-[4,4]" />
  </svg>
);

export const NITRO_GROUP_SVG = (
  <g transform="translate(50, 10) scale(0.6)">
    <text x="-15" y="-10" className="fill-red-500 font-bold text-[20px]">NO₂</text>
  </g>
);

export const BROMO_GROUP_SVG = (
  <g transform="translate(50, 10) scale(0.6)">
    <text x="-10" y="-10" className="fill-orange-500 font-bold text-[20px]">Br</text>
  </g>
);

export const DIENE_SVG = (
  <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-cyan-400 stroke-[2.5]">
    <path d="M 20,20 L 40,40 L 60,40 L 80,20" />
    <path d="M 20,25 L 40,45" strokeOpacity="0.5" />
    <path d="M 60,45 L 80,25" strokeOpacity="0.5" />
  </svg>
);
