'use client';

import { redirect } from 'next/navigation';
import { useCallback, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';

import { User } from '@parthenonlab/types';

import { Header, Loading } from '@/components';
import { API_URLS } from '@/constants/api';
import { useFetch, useParthenon } from '@/hooks';

import styles from './layout.module.scss';

const ProtectedLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const { isLoaded, isSignedIn } = useUser();

  const { fetchGet, fetchPost } = useFetch();
  const { isUserFetched, setStateUser, user } = useParthenon();

  const fetchUser = useCallback(async () => {
    try {
      const data = await fetchGet<User>(API_URLS.ME);
      setStateUser(data);

      if (data && !sessionStorage.getItem('parthenon_login_notified')) {
        sessionStorage.setItem('parthenon_login_notified', 'true');

        await fetchPost(API_URLS.NOTIFY_LOGIN, {
          path: window.location.pathname,
        });
      }
    } catch {
      setStateUser(null);
    }
  }, [fetchGet, fetchPost, setStateUser]);

  useEffect(() => {
    if (isUserFetched || !isSignedIn) return;
    if (!user) fetchUser();
  }, [fetchUser, isSignedIn, isUserFetched, user]);

  if (!isLoaded) return <Loading />;
  if (!isSignedIn) return redirect('/');

  return (
    <>
      <Header />
      <div className={styles.container}>{children}</div>
    </>
  );
};

export default ProtectedLayout;
