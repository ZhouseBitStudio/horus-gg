// Teams that no longer field a side. The pulled VALORANT file carries its own
// historic list; the LoL side needs its own, because a disband date recorded for
// one game says nothing about the other.
// Los Ratones: disbanded 12 Feb 2026 after elimination from LEC Versus. The LoL
// feed has never retired the team page, so the site has to say it itself.
const HISTORIC_LOL_TEAMS: Record<string, string> = {
  'los ratones': '2026-02-12',
};

const key = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export const historicLolTeam = (name?: string): { disbandedOn?: string } | null => {
  if (!name) return null;
  const disbandedOn = HISTORIC_LOL_TEAMS[key(name)];
  return disbandedOn ? { disbandedOn } : null;
};

// A team with no current side shows no roster at all, never its last known five.
// The LoL feed still serves a stale two for Los Ratones, so the site decides.
const NO_CURRENT_SIDE = new Set<string>(['los ratones']);

export const hasNoCurrentSide = (name?: string): boolean => (name ? NO_CURRENT_SIDE.has(key(name)) : false);
