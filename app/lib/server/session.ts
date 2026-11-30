import { currentUser, type User as ClerkUser } from '@clerk/nextjs/server';

import {
  findOrCreateDiscordUser,
  findOrCreateTwitchUser,
  getUser,
  linkTwitch,
} from '@parthenonlab/services';

import { User } from '@parthenonlab/types';

import { connectDatabase } from '@/lib/database';

type ExternalAccount = ClerkUser['externalAccounts'][number];

export interface ClerkSession {
  clerkUser: ClerkUser;
  discord?: ExternalAccount;
  twitch?: ExternalAccount;
}

export interface SessionUser extends ClerkSession {
  user: User;
}

export interface SyncResult {
  user: User;
  /** Twitch was linked (or a Twitch-only user merged in) during this sync. */
  linkedTwitch: boolean;
}

const findVerifiedAccount = (
  clerkUser: ClerkUser,
  provider: 'oauth_discord' | 'oauth_twitch',
) =>
  clerkUser.externalAccounts.find(
    account =>
      account.provider === provider &&
      account.verification?.status === 'verified' &&
      !!account.providerUserId,
  );

/**
 * Reads the signed-in Clerk user and their verified Discord and Twitch accounts.
 *
 * @returns The Clerk session, or null if not signed in or no provider is verified
 */
export const getClerkSession = async (): Promise<ClerkSession | null> => {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const discord = findVerifiedAccount(clerkUser, 'oauth_discord');
  const twitch = findVerifiedAccount(clerkUser, 'oauth_twitch');

  if (!discord && !twitch) return null;
  return { clerkUser, discord, twitch };
};

/**
 * Finds the Parthenon user for a Clerk session, without creating or linking.
 * Discord is checked first, then Twitch, so signing in with either linked provider
 * resolves to the same user.
 *
 * @param session - The Clerk session
 * @returns The user, or null if none exists yet
 */
export const findSessionUser = async ({
  discord,
  twitch,
}: ClerkSession): Promise<User | null> => {
  await connectDatabase();

  const discordUser = discord
    ? await getUser({ discord_id: discord.providerUserId })
    : null;

  if (discordUser) return discordUser;
  if (!twitch) return null;

  return getUser({ twitch_id: twitch.providerUserId });
};

/**
 * Finds or creates the Parthenon user for a Clerk session, and links Twitch to Discord
 * when the session has both.
 *
 * @param session - The Clerk session (has Discord, Twitch, or both)
 * @returns The resolved user, and whether Twitch was linked during this sync
 */
export const syncSessionUser = async ({
  discord,
  twitch,
}: ClerkSession): Promise<SyncResult> => {
  await connectDatabase();

  const twitchAccount = twitch && {
    id: twitch.providerUserId,
    username: twitch.username ?? twitch.providerUserId,
  };

  if (!discord) {
    const user = await findOrCreateTwitchUser(twitchAccount!);
    return { user, linkedTwitch: false };
  }

  const user = await findOrCreateDiscordUser({
    id: discord.providerUserId,
    username: discord.username ?? discord.providerUserId,
    name: discord.firstName || discord.username || discord.providerUserId,
  });

  if (!twitchAccount || user.twitch) return { user, linkedTwitch: false };

  const result = await linkTwitch(discord.providerUserId, twitchAccount);

  if (result.status === 'linked' || result.status === 'merged') {
    return { user: result.user, linkedTwitch: true };
  }

  return { user, linkedTwitch: false };
};
