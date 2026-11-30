'use client';

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { useEffect, useState } from 'react';

import {
  getPokeballImage,
  getPokemonIcon,
  getPokemonTypeImage,
  POKEMON_LIST,
} from '@parthenonlab/core';

import { Loading } from '@/components';
import { API_URLS } from '@/constants/api';
import { useFetch, useParthenon } from '@/hooks';

import type { CatchesResponse } from '@/interfaces/catch';

import styles from './page.module.scss';

interface CaughtEntry {
  caughtAt: Date;
  count: number;
}

const DEFAULT_ICON = { gender: null, shiny: false };

export const Pokedex = () => {
  const { fetchGet } = useFetch();
  const { isUserFetched, user } = useParthenon();
  const [caughtMap, setCaughtMap] = useState<Map<number, CaughtEntry>>(
    new Map(),
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGet<CatchesResponse>(`${API_URLS.CATCHES}?limit=0`).then(result => {
      const map = new Map<number, CaughtEntry>();
      for (const c of result?.catches ?? []) {
        const existing = map.get(c.pokemon_id);
        if (existing) {
          existing.count += 1;
          const date = new Date(c.caught_at);
          if (date > existing.caughtAt) existing.caughtAt = date;
        } else {
          map.set(c.pokemon_id, {
            caughtAt: new Date(c.caught_at),
            count: 1,
          });
        }
      }
      setCaughtMap(map);
      setLoading(false);
    });
  }, [fetchGet]);

  if (isUserFetched && !user?.discord) redirect('/dashboard');
  if (loading) return <Loading />;

  return (
    <div className={styles.pokedex}>
      <div className={styles.headline}>
        <h1>POKÉDEX</h1>
        <Link href="/pc-box" className={styles.pcBoxLink}>
          Go to PC Box →
        </Link>
      </div>
      <p className={styles.subtitle}>
        Obtained:{' '}
        {Array.from(caughtMap.values()).reduce((sum, e) => sum + e.count, 0)} |
        Unique: {caughtMap.size}
      </p>
      <div className={styles.grid}>
        {POKEMON_LIST.map(p => {
          const entry = caughtMap.get(p.id);
          return (
            <div
              key={p.id}
              className={`${styles.card} ${!entry ? styles.uncaught : ''}`}>
              <span className={styles.id}>
                #{String(p.id).padStart(4, '0')}
              </span>
              {entry && (
                <div className={styles.caughtBadge}>
                  <img
                    src={getPokeballImage('pokeball')}
                    alt="Pokéball"
                    className={styles.pokeball}
                  />
                  {entry.count > 1 && <span>x{entry.count}</span>}
                </div>
              )}
              <img
                src={getPokemonIcon(p, DEFAULT_ICON)}
                alt={p.name}
                className={styles.sprite}
              />
              {entry && <span className={styles.name}>{p.name}</span>}
              <div className={styles.types}>
                {p.types.map(type => (
                  <span key={type} className={`${styles.type} ${styles[type]}`}>
                    <img
                      src={getPokemonTypeImage(type)}
                      alt={type}
                      className={styles.typeImage}
                    />
                    <span className={styles.typeLabel}>{type}</span>
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
