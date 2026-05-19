import { ActivityModel } from '@parthenonlab/models';
import { ActivityFields } from '@parthenonlab/types';

export const updateActivity = async (
  key: keyof ActivityFields,
  discordId: string,
): Promise<void> => {
  await ActivityModel.findOneAndUpdate(
    { discord_id: discordId },
    { $set: { [key]: { last_used: new Date() } } },
    { upsert: true },
  );
};
