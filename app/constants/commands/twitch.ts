export const TWITCH_COMMANDS = [
  {
    name: '!commands',
    description: 'Displays the link for the list of all commands',
  },
  {
    name: '!discord',
    description: 'Displays the link for AthenaUS Discord invite',
  },
  {
    name: '!dstmods',
    description: 'Displays the link for AthenaUS DST mods',
  },
  {
    name: '!gamble',
    sub: '<amount>',
    description: 'Play your silver coins for a chance to double it',
    note: 'Accepted Values: <positive number> | half | all',
  },
  {
    name: '!give',
    sub: '<@username> <amount>',
    description: 'Give silver coins to another user',
    note: 'Accepted Value: <positive number>',
  },
  {
    name: '!hug',
    sub: '<@username>',
    description: 'Give someone a hug in chat',
  },
  {
    name: '!lurk',
    description: 'Let the chat know when you start lurking',
  },
  {
    name: '!points',
    description: 'Display the amount of silver coins you have',
  },
  {
    name: '!steam',
    description: 'Displays the link for AthenaUS Steam',
  },
  {
    name: '!switch',
    description: 'Displays the AthenaUS Switch Friend Code',
  },
  {
    name: '!twitter',
    description: 'Displays the link for AthenaUS X (Twitter)',
  },
  {
    name: '!web',
    description: 'Displays the link for Parthenon website',
  },
];
