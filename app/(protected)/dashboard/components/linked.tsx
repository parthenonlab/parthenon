'use client';

import { useState } from 'react';
import { useUser } from '@clerk/nextjs';

import { User } from '@parthenonlab/types';

import { API_URLS } from '@/constants/api';
import { useFetch, useParthenon } from '@/hooks';
import { DiscordIcon, TwitchIcon } from '@/images/icons';

import styles from '../styles/linked.module.scss';

export const AccountLinked = ({
  discord,
  twitch,
}: {
  discord: string;
  twitch: string;
}) => {
  const { user: clerkUser } = useUser();
  const { setStateUser } = useParthenon();
  const { fetchPatch } = useFetch();
  const [unlinking, setUnlinking] = useState(false);

  // Unlinking needs a Discord login, or the Clerk user would be left without one
  const canUnlink = !!clerkUser?.externalAccounts.some(
    account => account.provider === 'discord',
  );

  const handleUnlink = async () => {
    if (!window.confirm('Are you sure you want to unlink your Twitch account?'))
      return;

    setUnlinking(true);

    const updated = await fetchPatch<User, { action: string }>(API_URLS.ME, {
      action: 'unlink_twitch',
    });

    if (!updated) return setUnlinking(false);

    await clerkUser?.reload();
    setStateUser(updated);
  };

  return (
    <div className={styles.linked}>
      <h2>Accounts Linked</h2>
      <div className={styles.buttons}>
        <a
          className={styles.button}
          href={`https://twitch.tv/${twitch}`}
          target="_blank">
          <TwitchIcon />
          <span>{twitch}</span>
        </a>
        <div className={styles.button}>
          <DiscordIcon />
          <span>{discord}</span>
        </div>
      </div>
      {canUnlink && (
        <button
          className={styles.note}
          disabled={unlinking}
          onClick={handleUnlink}>
          {unlinking ? 'Unlinking...' : 'Unlink Twitch Account'}
        </button>
      )}
    </div>
  );
};
