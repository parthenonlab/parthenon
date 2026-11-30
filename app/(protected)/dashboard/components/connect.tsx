'use client';

import { useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { isClerkAPIResponseError } from '@clerk/nextjs/errors';

import { DiscordIcon, TwitchIcon } from '@/images/icons';

import styles from '../styles/connect.module.scss';

type Provider = 'discord' | 'twitch';

const PROVIDERS = {
  discord: { icon: DiscordIcon, label: 'Discord' },
  twitch: { icon: TwitchIcon, label: 'Twitch' },
} as const;

const getErrorMessage = (error: unknown) =>
  isClerkAPIResponseError(error)
    ? (error.errors[0]?.longMessage ?? error.message)
    : 'Something went wrong. Please try again.';

export const Connect = ({
  provider,
  taken = false,
}: {
  provider: Provider;
  /** The signed-in account for this provider is linked to another user. */
  taken?: boolean;
}) => {
  const { user: clerkUser } = useUser();
  const [error, setError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  const { icon: Icon, label } = PROVIDERS[provider];

  // An earlier attempt that didn't finish leaves an unverified account behind
  const pending = clerkUser?.externalAccounts.find(
    account =>
      account.provider === provider &&
      account.verification?.status !== 'verified',
  );

  const pendingError = pending?.verification?.error?.longMessage;

  const handleConnect = async () => {
    if (!clerkUser) return;

    setConnecting(true);
    setError(null);

    try {
      const redirectUrl = window.location.href;
      const account = pending
        ? await pending.reauthorize({ redirectUrl })
        : await clerkUser.createExternalAccount({
            strategy: `oauth_${provider}`,
            redirectUrl,
          });

      const url = account.verification?.externalVerificationRedirectURL;
      if (!url) throw new Error('Missing redirect URL');

      window.location.href = url.href;
    } catch (err) {
      setError(getErrorMessage(err));
      setConnecting(false);
    }
  };

  const message =
    error ??
    pendingError ??
    (taken
      ? `This ${label} account is already linked to another user. Sign in with ${label} instead, or connect a different account.`
      : null);

  return (
    <div className={styles.connect}>
      <h2>Link your {label} account!</h2>
      <p className={styles.description}>
        {provider === 'discord'
          ? 'Connect Discord to play games, catch Pokémon and keep your progress in one place.'
          : 'Connect Twitch to combine your points and sign in with either account.'}
      </p>
      <button
        className={`${styles.button} ${styles[provider]}`}
        disabled={connecting || !clerkUser}
        onClick={handleConnect}>
        <Icon />
        <span>{connecting ? 'Connecting...' : `Connect ${label}`}</span>
      </button>
      {message && <p className={styles.error}>{message}</p>}
    </div>
  );
};
