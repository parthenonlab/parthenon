'use client';

import Image from 'next/image';
import { useUser } from '@clerk/nextjs';

import { formatNumberToString } from '@parthenonlab/core';

import { Loading } from '@/components';
import { useParthenon } from '@/hooks';
import { SilverIcon, StarIcon } from '@/images/icons';

import { AccountLinked, Connect, Register } from './components';
import styles from './page.module.scss';

export const Dashboard = () => {
  const { user: userClerk } = useUser();
  const { isUserFetched, user } = useParthenon();

  const renderRightSection = () => {
    if (!isUserFetched) return <Loading />;
    if (!user) return <Register />;

    if (!user.discord) return <Connect provider="discord" />;

    if (!user.twitch) {
      // Clerk has a verified Twitch account, but the server couldn't link it
      const twitchTaken = !!userClerk?.externalAccounts.some(
        account =>
          account.provider === 'twitch' &&
          account.verification?.status === 'verified',
      );

      return <Connect provider="twitch" taken={twitchTaken} />;
    }

    return (
      <AccountLinked
        discord={user.discord.username}
        twitch={user.twitch.username}
      />
    );
  };

  const nameLabel =
    user &&
    (user.discord?.name ?? user.discord?.username ?? user.twitch?.username);

  const displayName = nameLabel ? `, ${nameLabel}` : '';

  return (
    <div className={styles.dashboard}>
      <div className={styles.info}>
        <h1>Welcome{displayName}!</h1>
        <div className={styles.bio}>
          <figure className={styles.avatar}>
            {userClerk && (
              <Image
                alt="Avatar"
                height={200}
                priority
                quality={100}
                src={userClerk.imageUrl}
                width={200}
              />
            )}
          </figure>
          <div className={styles.balance}>
            <div className={styles.item}>
              <p className={styles.label}>
                <span>POINTS</span>
                <span>{user ? formatNumberToString(user.cash) : 0}</span>
              </p>
              <SilverIcon />
            </div>
            <div className={styles.item}>
              <p className={styles.label}>
                <span>STARS</span>
                <span>{user ? formatNumberToString(user.stars) : 0}</span>
              </p>
              <StarIcon />
            </div>
          </div>
        </div>
      </div>
      <div className={styles.status}>{renderRightSection()}</div>
    </div>
  );
};
