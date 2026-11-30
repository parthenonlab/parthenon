'use client';

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import {
  getPCBoxCapacity,
  getPokeballImage,
  getPokemonIcon,
  getPokemonTypeImage,
  PC_BOX,
  POKEMON_LIST,
} from '@parthenonlab/core';

import { PokemonCatch, User } from '@parthenonlab/types';

import { Loading } from '@/components';
import { API_URLS } from '@/constants/api/urls';
import { useFetch, useParthenon } from '@/hooks';
import { SilverIcon } from '@/images/icons';
import { formatDate, formatTime } from '@/lib/utils';

import type { CatchesResponse } from '@/interfaces/catch';

import styles from './page.module.scss';

const LIMIT = 30;

const POKEMON_BY_ID = new Map(POKEMON_LIST.map(p => [p.id, p]));

export const PcBox = () => {
  const { fetchDelete, fetchGet, fetchPatch } = useFetch();
  const { isUserFetched, user, setStateUser } = useParthenon();
  const [catches, setCatches] = useState<PokemonCatch[]>([]);
  const [total, setTotal] = useState(0);
  const [unique, setUnique] = useState(0);
  const [skip, setSkip] = useState(0);
  const [sort, setSort] = useState<'recent' | 'name' | 'id'>('recent');
  const [loading, setLoading] = useState(true);
  const [sorting, setSorting] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [releasing, setReleasing] = useState<string | null>(null);
  const [upgrading, setUpgrading] = useState(false);
  const initialized = useRef(false);

  useEffect(() => {
    fetchGet<CatchesResponse>(
      `${API_URLS.CATCHES}?skip=0&limit=${LIMIT}&sort=recent`,
    ).then(result => {
      if (result) {
        setCatches(result.catches);
        setTotal(result.total);
        setUnique(result.unique);
      }
      setLoading(false);
      initialized.current = true;
    });
  }, [fetchGet]);

  useEffect(() => {
    if (!initialized.current) return;
    setSorting(true);
    setSkip(0);
    fetchGet<CatchesResponse>(
      `${API_URLS.CATCHES}?skip=0&limit=${LIMIT}&sort=${sort}`,
    ).then(result => {
      if (result) {
        setCatches(result.catches);
        setTotal(result.total);
        setUnique(result.unique);
      }
      setSorting(false);
    });
  }, [sort, fetchGet]);

  const capacity = user ? getPCBoxCapacity(user) : 0;

  const handleUpgrade = async () => {
    if (!user) return;
    if (
      !confirm(
        `Upgrade PC Box by ${PC_BOX.UPGRADE_SLOTS} slots for ${PC_BOX.UPGRADE_COST.toLocaleString()} silver? This cannot be undone.`,
      )
    )
      return;
    setUpgrading(true);
    try {
      const updated = await fetchPatch<User, { action: string }>(API_URLS.ME, {
        action: 'upgrade_box',
      });
      if (updated) setStateUser(updated);
    } finally {
      setUpgrading(false);
    }
  };

  const handleRelease = async (id: string, pokemonName: string) => {
    if (!confirm(`Release ${pokemonName}? This cannot be undone.`)) return;
    setReleasing(id);
    try {
      const res = await fetchDelete(`/api/catches/${id}`);
      if (res) {
        setCatches(prev => prev.filter(c => c.catch_id !== id));
        setTotal(prev => prev - 1);
      }
    } finally {
      setReleasing(null);
    }
  };

  const handleLoadMore = async () => {
    const nextSkip = skip + LIMIT;
    setLoadingMore(true);
    const result = await fetchGet<CatchesResponse>(
      `${API_URLS.CATCHES}?skip=${nextSkip}&limit=${LIMIT}&sort=${sort}`,
    );
    if (result) {
      setCatches(prev => [...prev, ...result.catches]);
      setSkip(nextSkip);
    }
    setLoadingMore(false);
  };

  if (isUserFetched && !user?.discord) redirect('/dashboard');
  if (loading) return <Loading />;

  return (
    <div className={styles.pcBox}>
      <div className={styles.headline}>
        <div className={styles.upgradeSection}>
          <p className={styles.upgradeInfo}>
            Balance: {user?.cash?.toLocaleString() ?? 0}{' '}
            <SilverIcon size={14} />
          </p>
          <p className={styles.upgradeInfo}>
            Available Space: {Math.max(0, capacity - total)} / {capacity}
            {total >= capacity && (
              <>
                {' '}
                — <span className={styles.full}>FULL</span>
              </>
            )}
          </p>
          <button
            className={styles.upgradeButton}
            onClick={handleUpgrade}
            disabled={upgrading || (user?.cash ?? 0) < PC_BOX.UPGRADE_COST}>
            {upgrading
              ? '...'
              : `Add ${PC_BOX.UPGRADE_SLOTS} Slots — ${PC_BOX.UPGRADE_COST.toLocaleString()}`}
            <SilverIcon size={14} />
          </button>
        </div>
        <h1>PC BOX</h1>
        <Link href="/pokedex" className={styles.pokedexLink}>
          Go to Pokédex →
        </Link>
      </div>
      <p className={styles.subtitle}>
        Obtained: {total} | Unique: {unique}
      </p>
      <div className={styles.sortButtons}>
        {(['recent', 'name', 'id'] as const).map(option => (
          <button
            key={option}
            className={`${styles.sortButton} ${sort === option ? styles.active : ''}`}
            onClick={() => setSort(option)}>
            {option === 'recent'
              ? 'Most Recent'
              : option === 'name'
                ? 'Alphabetical'
                : 'Pokédex #'}
          </button>
        ))}
      </div>
      {sorting ? (
        <Loading />
      ) : (
        <div className={styles.grid}>
          {catches.map(c => {
            const pokemon = POKEMON_BY_ID.get(c.pokemon_id);
            if (!pokemon) return null;
            return (
              <div key={c.catch_id} className={styles.slot}>
                <div
                  className={`${styles.card} ${c.shiny ? styles.shiny : ''}`}>
                  <span className={styles.dexId}>
                    #{String(pokemon.id).padStart(4, '0')}
                  </span>
                  {c.favorite && <span className={styles.favorite}>★</span>}
                  <img
                    src={getPokemonIcon(pokemon, c)}
                    alt={pokemon.name}
                    className={styles.sprite}
                  />
                  <span className={styles.name}>{pokemon.name}</span>
                  <div className={styles.types}>
                    {pokemon.types.map(type => (
                      <span
                        key={type}
                        className={`${styles.type} ${styles[type]}`}>
                        <img
                          src={getPokemonTypeImage(type)}
                          alt={type}
                          className={styles.typeImage}
                        />
                        <span className={styles.typeLabel}>{type}</span>
                      </span>
                    ))}
                  </div>
                  <div className={styles.meta}>
                    {c.gender &&
                      !['nidoran-f', 'nidoran-m'].includes(pokemon.slug) && (
                        <span className={styles.gender}>
                          {c.gender === 'female' ? '♀' : '♂'}
                        </span>
                      )}
                    {c.shiny && <span className={styles.shinyBadge}>✦</span>}
                  </div>
                  <div className={styles.caught}>
                    <img
                      src={getPokeballImage(c.ball_used)}
                      alt="Pokéball"
                      className={styles.pokeball}
                    />
                    <span>
                      {formatDate(new Date(c.caught_at))}{' '}
                      {formatTime(new Date(c.caught_at))}
                    </span>
                  </div>
                </div>
                <button
                  className={styles.releaseButton}
                  onClick={() => handleRelease(c.catch_id, pokemon.name)}
                  disabled={releasing === c.catch_id}>
                  {releasing === c.catch_id ? '...' : 'Release'}
                </button>
              </div>
            );
          })}
        </div>
      )}
      {!sorting && catches.length < total && (
        <button
          className={styles.loadMoreButton}
          onClick={handleLoadMore}
          disabled={loadingMore}>
          {loadingMore ? '...' : 'Load More'}
        </button>
      )}
    </div>
  );
};
