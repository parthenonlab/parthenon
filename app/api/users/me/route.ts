import { NextRequest, NextResponse } from 'next/server';
import { clerkClient } from '@clerk/nextjs/server';

import { getPCBoxCapacity } from '@parthenonlab/core';
import { buyPCBoxUpgrade, unlinkTwitch } from '@parthenonlab/services';

import {
  getClerkSession,
  syncSessionUser,
  toErrorResponse,
  withApiAuth,
} from '@/lib/server';

import {
  mergeNotification,
  unlinkNotification,
  upgradeNotification,
} from '@/lib/utils';

/**
 * GET /api/users/me
 * Resolves the Parthenon user for the signed-in Clerk session.
 * Creates the user on first login (Discord or Twitch) and links Twitch to Discord
 * when the session has both.
 *
 * @returns The user object, or an error response
 */
export const GET = async () => {
  try {
    const session = await getClerkSession();

    if (!session)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { user, linkedTwitch } = await syncSessionUser(session);

    if (linkedTwitch) await mergeNotification(user, session.clerkUser.imageUrl);

    return NextResponse.json(user);
  } catch (error) {
    return toErrorResponse(error);
  }
};

/**
 * PATCH /api/users/me
 * Performs an action on the signed-in user. Supports: upgrade_box, unlink_twitch.
 *
 * @param request.body.action - The action to perform
 * @returns The updated user object, or an error response
 */
export const PATCH = withApiAuth(
  async (
    request: NextRequest,
    _context: { params: Promise<{}> },
    discordId: string,
    { clerkUser, discord, twitch, user },
  ) => {
    try {
      const { action } = await request.json();

      if (action === 'upgrade_box') {
        const updated = await buyPCBoxUpgrade({ user_id: user.user_id });

        if (!updated)
          return NextResponse.json(
            { error: 'Insufficient funds' },
            { status: 400 },
          );

        await upgradeNotification(
          updated,
          getPCBoxCapacity(updated),
          clerkUser.imageUrl,
        );

        return NextResponse.json(updated);
      }

      if (action === 'unlink_twitch') {
        // Twitch must not be the only way into this Clerk user
        if (!discord)
          return NextResponse.json(
            { error: 'Sign in with Discord to unlink Twitch' },
            { status: 400 },
          );

        // Clerk first: if the database update then fails, the next sync sees no
        // Twitch in Clerk and leaves the link in place, so unlinking can be retried
        if (twitch) {
          const clerk = await clerkClient();
          await clerk.users.deleteUserExternalAccount({
            userId: clerkUser.id,
            externalAccountId: twitch.id,
          });
        }

        const updated = await unlinkTwitch(discordId);

        if (!updated)
          return NextResponse.json({ error: 'Not found' }, { status: 404 });

        await unlinkNotification(updated, clerkUser.imageUrl);
        return NextResponse.json(updated);
      }

      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    } catch (error) {
      return toErrorResponse(error);
    }
  },
);
