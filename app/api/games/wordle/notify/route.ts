import { NextRequest, NextResponse } from 'next/server';

import { toErrorResponse, withApiAuth } from '@/lib/server';
import { wordleNotification } from '@/lib/utils';

export const POST = withApiAuth(
  async (
    request: NextRequest,
    _context: { params: Promise<{}> },
    _discordId: string,
    { clerkUser, user },
  ) => {
    try {
      const { answer, guesses, reward } = await request.json();

      await wordleNotification(
        user,
        answer,
        guesses,
        reward ?? 0,
        clerkUser.imageUrl,
      );

      return NextResponse.json({ success: true });
    } catch (error) {
      return toErrorResponse(error);
    }
  },
);
