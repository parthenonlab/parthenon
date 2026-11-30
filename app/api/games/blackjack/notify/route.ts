import { NextRequest, NextResponse } from 'next/server';

import { toErrorResponse, withApiAuth } from '@/lib/server';
import { blackjackNotification } from '@/lib/utils';

export const POST = withApiAuth(
  async (
    request: NextRequest,
    _context: { params: Promise<{}> },
    _discordId: string,
    { clerkUser, user },
  ) => {
    try {
      const { playerTotal, dealerTotal, result, cashDelta } =
        await request.json();

      await blackjackNotification(
        user,
        playerTotal,
        dealerTotal,
        result,
        cashDelta,
        clerkUser.imageUrl,
      );

      return NextResponse.json({ success: true });
    } catch (error) {
      return toErrorResponse(error);
    }
  },
);
