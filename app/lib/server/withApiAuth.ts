import { NextRequest, NextResponse } from 'next/server';

import { findSessionUser, getClerkSession, SessionUser } from './session';

type RouteContext<T> = { params: Promise<T> };

/**
 * Wraps a Next.js route handler with Clerk authentication and resolves the Parthenon user.
 * Works for any linked user, including Twitch-only users.
 * Returns 401 if not signed in, or 404 if the user has not been synced yet (via GET /api/users/me).
 *
 * @param handler - The route handler to wrap
 * @param handler.req - The incoming Next.js request
 * @param handler.context - The route context containing dynamic params
 * @param handler.session - The Parthenon user with their Clerk session
 * @returns The wrapped route handler
 */
export const withSessionAuth = <T extends Record<string, string> = {}>(
  handler: (
    req: NextRequest,
    context: RouteContext<T>,
    session: SessionUser,
  ) => Promise<NextResponse>,
) => {
  return async (req: NextRequest, context: RouteContext<T>) => {
    const clerkSession = await getClerkSession();

    if (!clerkSession) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await findSessionUser(clerkSession);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return handler(req, context, { ...clerkSession, user });
  };
};

/**
 * Wraps a Next.js route handler with Clerk authentication and requires a linked Discord account.
 * The Discord ID comes from the Parthenon user, so signing in with a linked Twitch account works too.
 * Returns 401 if not signed in, 404 if the user has not been synced, or 403 if Discord is not linked.
 *
 * @param handler - The route handler to wrap
 * @param handler.req - The incoming Next.js request
 * @param handler.context - The route context containing dynamic params
 * @param handler.discordId - The user's linked Discord ID
 * @param handler.session - The Parthenon user with their Clerk session
 * @returns The wrapped route handler
 */
export const withApiAuth = <T extends Record<string, string> = {}>(
  handler: (
    req: NextRequest,
    context: RouteContext<T>,
    discordId: string,
    session: SessionUser,
  ) => Promise<NextResponse>,
) =>
  withSessionAuth<T>(async (req, context, session) => {
    if (!session.user.discord) {
      return NextResponse.json(
        { error: 'Discord account not linked' },
        { status: 403 },
      );
    }

    return handler(req, context, session.user.discord.id, session);
  });
