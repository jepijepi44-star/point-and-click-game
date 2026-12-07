// world.js — the painted scene's data: hotspots, inventory items and the
// gull's memory. Hotspots are circles on the canvas; each knows where Mira
// should stand to use it and what it is called when the cursor hovers it.

export const ITEMS = {
  matchbox: {
    id: 'matchbox',
    name: 'Matchbox',
    blurb: 'Three matches left. Enough for one lighthouse.',
    color: '#c94f38',
  },
  shell: {
    id: 'shell',
    name: 'Shiny Shell',
    blurb: 'It catches the moonlight. The gull keeps staring at it.',
    color: '#e8b4c8',
  },
  oil: {
    id: 'oil',
    name: 'Oil Can',
    blurb: 'Smells of fish and machine oil. The gull hoarded it.',
    color: '#7a9a4d',
  },
  key: {
    id: 'key',
    name: 'Brass Key',
    blurb: 'Star-shaped teeth. It must fit the lighthouse door.',
    color: '#f2c14e',
  },
};

// Hotspots, in the order Tab cycles them. groundX is where Mira walks to.
export const HOTSPOTS = [
  {
    id: 'tidepool',
    name: 'Tide Pool',
    x: 150, y: 640, r: 64,
    groundX: 150,
    hint: 'Something glints in the shallow water.',
  },
  {
    id: 'gull',
    name: 'Old Gull',
    x: 430, y: 468, r: 58,
    groundX: 430,
    hint: 'A grey gull watches you with one bright eye.',
  },
  {
    id: 'chest',
    name: 'Rusted Chest',
    x: 745, y: 612, r: 62,
    groundX: 745,
    hint: 'A sea chest, rusted shut at the hinges.',
  },
  {
    id: 'door',
    name: 'Lighthouse Door',
    x: 1015, y: 556, r: 72,
    groundX: 960,
    hint: 'A heavy oak door with a star-shaped keyhole.',
  },
  {
    id: 'lantern',
    name: 'Lantern Room',
    x: 1015, y: 168, r: 62,
    groundX: 960,
    hint: 'The great lamp, dark. It has waited years for a flame.',
  },
];

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}

// The gull remembers what the player did: his lines change with the flags.
export function gullLine(flags) {
  if (flags.shellGiven && flags.chestOpen) {
    return 'Gull: "Oil for the chest, key for the door — you learn fast, keeper."';
  }
  if (flags.shellGiven) {
    return 'Gull: "The chest by the door is rusted shut. Oil would sing it open."';
  }
  if (flags.gullMet) {
    return 'Gull: "A shiny shell, little keeper. Bring me one and I will trade."';
  }
  return 'Gull: "Caw! Another keeper? The light has been dark for years."';
}
