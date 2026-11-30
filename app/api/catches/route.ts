import { NextRequest, NextResponse } from 'next/server';

import { getCatches } from '@parthenonlab/services';

import { toErrorResponse, withApiAuth } from '@/lib/server';

export const GET = withApiAuth(
  async (
    request: NextRequest,
    _context: { params: Promise<{}> },
    discordId: string,
  ) => {
    try {
      const { searchParams } = new URL(request.url);
      const skip = parseInt(searchParams.get('skip') ?? '0', 10);
      const limit = parseInt(searchParams.get('limit') ?? '30', 10);
      const sort = (searchParams.get('sort') ?? 'recent') as
        'recent' | 'name' | 'id';

      const result = await getCatches(discordId, { skip, limit, sort });

      return NextResponse.json(result);
    } catch (error) {
      return toErrorResponse(error);
    }
  },
);
