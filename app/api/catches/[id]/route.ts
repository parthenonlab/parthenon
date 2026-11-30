import { NextRequest, NextResponse } from 'next/server';

import { deleteCatch } from '@parthenonlab/services';

import { toErrorResponse, withApiAuth } from '@/lib/server';

/**
 * DELETE /api/catches/:id
 * Releases (deletes) a catch belonging to the authenticated user.
 *
 * @returns 204 on success, 404 if not found, or an error response
 */
export const DELETE = withApiAuth<{ id: string }>(
  async (
    _request: NextRequest,
    context: { params: Promise<{ id: string }> },
    discordId: string,
  ) => {
    try {
      const { id } = await context.params;
      const deleted = await deleteCatch(id, discordId);

      if (!deleted) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
      }

      return NextResponse.json(deleted);
    } catch (error) {
      return toErrorResponse(error);
    }
  },
);
