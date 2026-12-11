export type Face = 'a' | 'b'
export interface Track { id: string; title: string; kind: string; at: number }

// `at` is the distance along the groove (scene units) where the track starts.
export const TRACKS: Record<Face, Track[]> = {
  a: [
    { id: 'A1', title: 'ZaLaMa', kind: 'Fintech · interface et design system', at: 1.4 },
    { id: 'A2', title: 'Ziama Group', kind: 'Identité · brand book', at: 4.6 },
    { id: 'A3', title: 'BEM Conakry', kind: 'Campagne · système visuel', at: 7.8 },
    { id: 'A4', title: 'Le labo', kind: 'Expériences · prototypes', at: 11 },
  ],
  b: [
    { id: 'B1', title: "Diaby La Voix d'Or", kind: 'Affiche · communication de concert', at: 1.4 },
    { id: 'B2', title: 'Andy', kind: 'Identité · réalisateur', at: 4.6 },
    { id: 'B3', title: 'AURA+', kind: "Pistes d'identité", at: 7.8 },
    { id: 'B4', title: 'Archives', kind: 'Les débuts, les brouillons', at: 11 },
  ],
}
export const TRACK_LEN = 2.6
