export const DISCORD_COMMANDS = [
  {
    name: '/8ball',
    sub: '<question>',
    description: 'Play a game of Magic 8-Ball',
  },
  {
    name: '/claim',
    description: 'Claim your daily silver coins',
    note: 'Note: Once per day',
  },
  {
    name: '/coinflip',
    description: 'Flip a coin!',
  },
  {
    name: '/explore',
    description: 'Explore the wild and find some Pokémon!',
  },
  {
    name: '/gamble',
    sub: '<amount>',
    description: 'Play your silver coins for a chance to double it',
    note: 'Accepted Values: <positive number> | half | all',
  },
  {
    name: '/give',
    sub: '<@user> <amount>',
    description: 'Give silver coins to another user',
    note: 'Accepted Value: <positive number>',
  },
  {
    name: '/help',
    description: 'Display official links for commands and FAQ',
  },
  {
    name: '/inventory',
    description: 'Check your inventory',
  },
  {
    name: '/leaderboard',
    description: 'Display a leaderboard based on amount of silver coins',
  },
  {
    name: '/points',
    description: 'Display the amount of silver coins you have',
  },
  {
    name: '/pokedex',
    description: 'View your Pokédex on Parthenon!',
  },
  {
    name: '/profile',
    description: 'Display your profile',
  },
  {
    name: '/shop',
    description: 'Browse the shop and buy items with your silver coins!',
  },
  {
    name: '/star',
    sub: '<@user>',
    description: 'Give a star as a form of endorsement',
    note: 'Note: Once per day',
  },
];
