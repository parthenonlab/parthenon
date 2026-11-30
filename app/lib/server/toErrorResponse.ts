import { NextResponse } from 'next/server';

import { DecryptionError, GameError } from '@/lib/utils';

/**
 * Converts an error caught in a route handler to a JSON error response.
 * `GameError` uses its own status, `DecryptionError` returns 400, and anything else returns 500.
 *
 * @param error - The caught error
 * @returns The error response
 */
export const toErrorResponse = (error: unknown): NextResponse => {
  if (error instanceof GameError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status },
    );
  }

  if (error instanceof DecryptionError) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(
    { error: error instanceof Error ? error.message : 'Internal server error' },
    { status: 500 },
  );
};
