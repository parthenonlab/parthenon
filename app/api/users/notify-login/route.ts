import { NextRequest, NextResponse } from 'next/server';

import { toErrorResponse, withSessionAuth } from '@/lib/server';
import { loginNotification } from '@/lib/utils';

export const POST = withSessionAuth(
  async (
    request: NextRequest,
    _context: { params: Promise<{}> },
    { clerkUser, user },
  ) => {
    try {
      const { path } = await request.json().catch(() => ({ path: undefined }));

      await loginNotification(user, clerkUser.imageUrl, path);

      return NextResponse.json({ success: true });
    } catch (error) {
      return toErrorResponse(error);
    }
  },
);
