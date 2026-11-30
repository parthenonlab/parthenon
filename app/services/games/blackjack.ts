import { INITIAL_BLACKJACK } from '@parthenonlab/core';

import {
  getStats,
  incCash,
  setLastUsed,
  setStats,
} from '@parthenonlab/services';

import { BlackjackStats } from '@parthenonlab/types';

import { BlackjackStatus, GameCode } from '@/enums/games';

import {
  ActiveGame,
  ActiveGameRequest,
  ActiveGameResult,
  BlackjackGameData,
} from '@/interfaces/games';

import { decrypt } from '@/lib/utils';
import { ActiveGameModel } from '@/models/game';

export const updateBlackjackGame = async (
  game: ActiveGame,
  discordId: string,
  payload: ActiveGameRequest,
): Promise<ActiveGameResult<BlackjackStats>> => {
  const updatedKey = crypto.randomUUID();
  const statusString = decrypt(payload.data.sessionCode!);
  const status = statusString.split('-')[0];
  const isDouble = statusString.split('-')[1] === 'double';

  const { bet } = game.data as BlackjackGameData;

  const userStats = await getStats(discordId);
  const stats = userStats?.[GameCode.Blackjack] ?? INITIAL_BLACKJACK;

  let cashDelta = 0;

  const updatedStats = { ...stats, totalPlays: stats.totalPlays + 1 };

  if (status === BlackjackStatus.Blackjack) {
    cashDelta = isDouble ? bet + bet * 2 : bet + Math.round(bet * 1.5);
    updatedStats.totalBlackjack = stats.totalBlackjack + 1;
    updatedStats.totalWon = stats.totalWon + 1;
  } else if (
    status === BlackjackStatus.Win ||
    status === BlackjackStatus.DealerBust
  ) {
    cashDelta = isDouble ? bet + bet * 2 : bet * 2;
    updatedStats.totalWon = stats.totalWon + 1;
  } else if (status === BlackjackStatus.Push) {
    cashDelta = bet;
  } else {
    if (isDouble) cashDelta = -bet;
  }

  await setStats(discordId, GameCode.Blackjack, updatedStats);
  await setLastUsed(discordId, 'blackjack');

  await ActiveGameModel.findOneAndDelete({
    discord_id: discordId,
    key: game.key,
  });

  if (cashDelta !== 0) await incCash({ discord_id: discordId }, cashDelta);

  return { key: updatedKey, cashDelta, stats: updatedStats };
};
