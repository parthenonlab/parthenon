import { CardSize } from '@/enums/games';
import { PlayCard } from '@/interfaces/games';

export const makeCard = (rank: string, suit = 'hearts'): PlayCard => ({
  rank: rank as PlayCard['rank'],
  suit: suit as PlayCard['suit'],
  size: CardSize.Large,
});

export const makeDeck = (...cards: PlayCard[]): PlayCard[] => [
  ...cards,
  ...Array(52 - cards.length).fill(makeCard('2', 'spades')),
];
