// Each player card fades its portrait into the team's own colour at the foot, so a
// jersey from another org disappears into the colour instead of showing its logo.
// Colours come from the team's own crest; a team without one falls back to the
// neutral card base, so the treatment still reads as deliberate rather than broken.
const TEAM_ACCENTS: Record<string, string> = {
  'anubis gaming': '#9e1217',
  'fn esports': '#9e8d56',
  'geekay esports': '#9e9400',
  'nigma galaxy': '#4a4a8f',
  'twisted minds': '#009e9c',
  'team falcons': '#009e5b',
  'r8 esports': '#286d9e',
  'al qadsiah': '#9e0000',
  'stallions': '#9e582d',
  'team ra ad': '#9e7409',
  '3bl esports': '#9e7156',
  'baam esports': '#9e0608',
  'disruptors': '#9e7f42',
  'one more esports': '#62072b',
  'jsk esports': '#006e32',
  'gng amazigh': '#1a709e',
  'pyramid iv esports': '#9e0010',
};

const FALLBACK = '#101826';

const accentKey = (value: string): string => {
  const cleaned = value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return cleaned;
};

export const teamAccent = (teamName?: string): string => {
  if (!teamName) return FALLBACK;
  return TEAM_ACCENTS[accentKey(teamName)] || FALLBACK;
};
