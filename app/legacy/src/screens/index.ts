// Which sub-screens are built. Everything else shows the placeholder, so Next always works.
import type { Screen } from '../screen';
import * as A from './anchors';
import * as L from './levelmap';
import * as E1 from './level2a';
import * as E2 from './level2b';
import * as Z from './zoom';

export const SCREENS: Record<string, Screen> = {
  // the ten v3 anchor screens
  A1: A.A1, B1: A.B1, B3: A.B3, C1: A.C1, D2: A.D2, D8: A.D8, E2: A.E2, E14: A.E14, F1: A.F1, G5: A.G5,
  // level maps
  D1: L.D1, E1: L.E1, G1: L.G1, H4: L.H4,
  // chapter 3 · level 2, in full
  E3: E1.E3, E4: E1.E4, E5: E1.E5, E6: E1.E6, E7: E1.E7, E8: E1.E8, E9: E1.E9, E10: E1.E10, E11: E1.E11,
  E12: E2.E12, E13: E2.E13, E15: E2.E15, E16: E2.E16, E17: Z.E17,
  E18: E2.E18, E19: E2.E19, E20: E2.E20, E21: E2.E21, E22: Z.E22,
};

export const placeholder = L.placeholder;
