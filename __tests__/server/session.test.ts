import { currentUser, type User as ClerkUser } from '@clerk/nextjs/server';

import {
  findOrCreateDiscordUser,
  findOrCreateTwitchUser,
  getUser,
  linkTwitch,
} from '@parthenonlab/services';

import { User } from '@parthenonlab/types';

import {
  ClerkSession,
  findSessionUser,
  getClerkSession,
  syncSessionUser,
} from '@/lib/server/session';

jest.mock('@clerk/nextjs/server', () => ({ currentUser: jest.fn() }));
jest.mock('@parthenonlab/services', () => ({
  findOrCreateDiscordUser: jest.fn(),
  findOrCreateTwitchUser: jest.fn(),
  getUser: jest.fn(),
  linkTwitch: jest.fn(),
}));
jest.mock('@/lib/database', () => ({ connectDatabase: jest.fn() }));

type ExternalAccount = ClerkUser['externalAccounts'][number];

const makeAccount = (
  provider: 'oauth_discord' | 'oauth_twitch',
  overrides: Partial<ExternalAccount> = {},
): ExternalAccount =>
  ({
    id: `${provider}-account`,
    provider,
    providerUserId: `${provider}-id`,
    username: `${provider}-username`,
    firstName: `${provider}-name`,
    verification: { status: 'verified' },
    ...overrides,
  }) as unknown as ExternalAccount;

const makeClerkUser = (...accounts: ExternalAccount[]): ClerkUser =>
  ({ id: 'clerk-id', externalAccounts: accounts }) as unknown as ClerkUser;

const makeSession = (
  accounts: Partial<Omit<ClerkSession, 'clerkUser'>>,
): ClerkSession => ({ clerkUser: makeClerkUser(), ...accounts });

const makeUser = (overrides: Partial<User> = {}): User => ({
  user_id: 'user-id',
  subscriber: false,
  cash: 500,
  bank: 0,
  stars: 0,
  box_space: 0,
  created_at: new Date(),
  updated_at: new Date(),
  ...overrides,
});

const discord = makeAccount('oauth_discord');
const twitch = makeAccount('oauth_twitch');

const discordUser = makeUser({
  discord: { id: 'oauth_discord-id', username: 'd', name: 'D' },
});

const twitchAccount = {
  id: 'oauth_twitch-id',
  username: 'oauth_twitch-username',
};

beforeEach(() => jest.resetAllMocks());

describe('getClerkSession', () => {
  it('returns null when not signed in', async () => {
    jest.mocked(currentUser).mockResolvedValue(null);

    expect(await getClerkSession()).toBeNull();
  });

  it('returns null when no provider is verified', async () => {
    jest.mocked(currentUser).mockResolvedValue(
      makeClerkUser(
        makeAccount('oauth_discord', {
          verification: { status: 'unverified' },
        } as Partial<ExternalAccount>),
      ),
    );

    expect(await getClerkSession()).toBeNull();
  });

  it('returns the verified Discord and Twitch accounts', async () => {
    jest.mocked(currentUser).mockResolvedValue(makeClerkUser(discord, twitch));

    const session = await getClerkSession();

    expect(session?.discord).toBe(discord);
    expect(session?.twitch).toBe(twitch);
  });
});

describe('findSessionUser', () => {
  it('finds the user by Discord first', async () => {
    jest.mocked(getUser).mockResolvedValue(discordUser);

    const user = await findSessionUser(makeSession({ discord, twitch }));

    expect(user).toBe(discordUser);
    expect(getUser).toHaveBeenCalledTimes(1);
    expect(getUser).toHaveBeenCalledWith({ discord_id: 'oauth_discord-id' });
  });

  it('falls back to Twitch when no Discord user exists', async () => {
    const twitchUser = makeUser();
    jest
      .mocked(getUser)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(twitchUser);

    const user = await findSessionUser(makeSession({ discord, twitch }));

    expect(user).toBe(twitchUser);
    expect(getUser).toHaveBeenLastCalledWith({ twitch_id: 'oauth_twitch-id' });
  });

  it('returns null when no user exists', async () => {
    jest.mocked(getUser).mockResolvedValue(null);

    expect(await findSessionUser(makeSession({ discord }))).toBeNull();
  });
});

describe('syncSessionUser', () => {
  it('finds or creates a Twitch-only user', async () => {
    const twitchUser = makeUser();
    jest.mocked(findOrCreateTwitchUser).mockResolvedValue(twitchUser);

    const result = await syncSessionUser(makeSession({ twitch }));

    expect(findOrCreateTwitchUser).toHaveBeenCalledWith(twitchAccount);
    expect(result).toEqual({ user: twitchUser, linkedTwitch: false });
  });

  it('finds or creates a Discord user', async () => {
    jest.mocked(findOrCreateDiscordUser).mockResolvedValue(discordUser);

    const result = await syncSessionUser(makeSession({ discord }));

    expect(findOrCreateDiscordUser).toHaveBeenCalledWith({
      id: 'oauth_discord-id',
      username: 'oauth_discord-username',
      name: 'oauth_discord-name',
    });
    expect(linkTwitch).not.toHaveBeenCalled();
    expect(result).toEqual({ user: discordUser, linkedTwitch: false });
  });

  it('falls back to the username when Discord has no display name', async () => {
    jest.mocked(findOrCreateDiscordUser).mockResolvedValue(discordUser);

    await syncSessionUser(
      makeSession({ discord: makeAccount('oauth_discord', { firstName: '' }) }),
    );

    expect(findOrCreateDiscordUser).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'oauth_discord-username' }),
    );
  });

  it('skips linking when the Discord user already has Twitch', async () => {
    jest.mocked(findOrCreateDiscordUser).mockResolvedValue({
      ...discordUser,
      twitch: { ...twitchAccount, cumulative_months: 0 },
    });

    const result = await syncSessionUser(makeSession({ discord, twitch }));

    expect(linkTwitch).not.toHaveBeenCalled();
    expect(result.linkedTwitch).toBe(false);
  });

  it.each(['linked', 'merged'] as const)(
    'returns the %s user when Twitch is linked',
    async status => {
      const linkedUser = makeUser({ user_id: 'linked' });
      jest.mocked(findOrCreateDiscordUser).mockResolvedValue(discordUser);
      jest.mocked(linkTwitch).mockResolvedValue({ status, user: linkedUser });

      const result = await syncSessionUser(makeSession({ discord, twitch }));

      expect(linkTwitch).toHaveBeenCalledWith(
        'oauth_discord-id',
        twitchAccount,
      );
      expect(result).toEqual({ user: linkedUser, linkedTwitch: true });
    },
  );

  it('keeps the Discord user when the Twitch account is taken', async () => {
    jest.mocked(findOrCreateDiscordUser).mockResolvedValue(discordUser);
    jest.mocked(linkTwitch).mockResolvedValue({ status: 'twitch_taken' });

    const result = await syncSessionUser(makeSession({ discord, twitch }));

    expect(result).toEqual({ user: discordUser, linkedTwitch: false });
  });
});
