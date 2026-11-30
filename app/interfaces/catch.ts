import { PokemonCatch } from '@parthenonlab/types';

export type CatchesResponse = {
  catches: PokemonCatch[];
  total: number;
  unique: number;
};
