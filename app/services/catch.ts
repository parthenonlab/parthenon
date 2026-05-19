import { Catch } from '@parthenonlab/types';
import { CatchModel } from '@parthenonlab/models';
import { POKEMON_ID_MAP } from '@/constants/pokemon';

type CatchSort = 'recent' | 'name' | 'id';

const SORT_MAP: Record<Exclude<CatchSort, 'name'>, Record<string, 1 | -1>> = {
  recent: { caught_at: -1 },
  id: { pokemon_id: 1 },
};

export type CatchesResponse = {
  catches: Catch[];
  total: number;
  unique: number;
};

export const getCatches = async (
  discordId: string,
  skip = 0,
  limit = 30,
  sort: CatchSort = 'recent',
): Promise<CatchesResponse> => {
  const query = CatchModel.find({ discord_id: discordId });

  const [allCatches, total, uniqueIds] = await Promise.all([
    sort === 'name'
      ? query
      : limit === 0
        ? query.sort(SORT_MAP[sort])
        : query.sort(SORT_MAP[sort]).skip(skip).limit(limit),
    CatchModel.countDocuments({ discord_id: discordId }),
    CatchModel.distinct('pokemon_id', { discord_id: discordId }),
  ]);

  const catches =
    sort === 'name'
      ? allCatches
          .sort((a, b) =>
            (POKEMON_ID_MAP[a.pokemon_id] ?? '').localeCompare(
              POKEMON_ID_MAP[b.pokemon_id] ?? '',
            ),
          )
          .slice(limit === 0 ? 0 : skip, limit === 0 ? undefined : skip + limit)
          .map(c => c.toObject() as Catch)
      : allCatches.map(c => c.toObject() as Catch);

  return { catches, total, unique: uniqueIds.length };
};

export const deleteCatch = async (
  catchId: string,
  discordId: string,
): Promise<boolean> => {
  const result = await CatchModel.deleteOne({
    catch_id: catchId,
    discord_id: discordId,
  });
  return result.deletedCount === 1;
};
