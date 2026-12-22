export type Lang = 'ar' | 'en';

export type NavSection =
  | 'home'
  | 'wild-rift'
  | 'lol-pc'
  | 'items'
  | 'valorant'
  | 'leaks'
  | 'lore'
  | 'glossary'
  | 'player'
  | 'esports'
  | 'teams'
  | 'matches'
  | 'news'
  | 'standings'
  | 'match-detail'
  | 'streamers'
  | 'search'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'settings'
  | 'sobek-ai'
  | 'not-found';

export type MobaLane = 'all' | 'top' | 'jungle' | 'mid' | 'adc' | 'support';

export type TierRank = 'S+' | 'S' | 'A' | 'B';

export interface ItemSlot {
  name: string;
  nameAr: string;
  itemId?: string; // Riot Data Dragon ID (free CDN)
  tag?: string;
}

export interface RuneSetup {
  keystone: string;
  keystoneAr: string;
  primaryTree: string;
  primaryRunes: string[];
  secondaryTree?: string;
  secondaryRunes: string[];
  shards?: string[];
}

export interface MobaBuild {
  id: string;
  game: 'wild-rift' | 'lol-pc';
  champion: string;
  championKey: string; // Riot Data Dragon key, e.g. "LeeSin", "Kaisa"
  titleAr: string;
  titleEn: string;
  lane: Exclude<MobaLane, 'all'>;
  tier: TierRank;
  winRate: string;
  pickRate: string;
  difficulty: 'سهل' | 'متوسط' | 'صعب';
  difficultyEn: 'Easy' | 'Medium' | 'Hard';
  startingItems: ItemSlot[];
  coreItems: ItemSlot[];
  boots: ItemSlot;
  situationalItems: ItemSlot[];
  runes: RuneSetup;
  spells: { name: string; spellKey: string }[];
  skillPriority: ('Q' | 'W' | 'E' | 'R')[];
  skillOrder15Or18: ('Q' | 'W' | 'E' | 'R')[];
  counters: string[];
  strongAgainst: string[];
  tipsAr: string[];
  tipsEn: string[];
  creatorCredit?: string;
}

export interface TrickEntry {
  id: string;
  game: 'lol-pc' | 'valorant' | 'wild-rift';
  titleAr: string;
  titleEn: string;
  categoryAr: string;
  categoryEn: string;
  subject: string; // Champion, Agent, or General
  difficulty: 'متوسط' | 'احترافي' | 'أساسي';
  difficultyEn: 'Basic' | 'Intermediate' | 'Pro';
  stepsAr: string[];
  stepsEn: string[];
  proNoteAr: string;
  proNoteEn: string;
  creatorCredit?: string;
  champNotes?: Record<string, { ar: string; en: string }>;
}

export type ValorantRole = 'all' | 'Duelist' | 'Initiator' | 'Controller' | 'Sentinel';

export interface ValorantLineup {
  map: string;
  site: string;
  side: 'Attack' | 'Defense';
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
}

export interface ValorantSetup {
  id: string;
  agent: string;
  agentUuid: string; // Free valorant-api.com UUID
  role: Exclude<ValorantRole, 'all'>;
  tier: TierRank;
  pickRate: string;
  bestMaps: string[];
  difficulty: 'سهل' | 'متوسط' | 'صعب';
  difficultyEn: 'Easy' | 'Medium' | 'Hard';
  weaponLoadout: {
    pistol: string;
    eco: string;
    fullBuy: string;
  };
  abilityPriority: string[];
  lineups: ValorantLineup[];
  tipsAr: string[];
  tipsEn: string[];
  creatorCredit?: string;
}

export interface CrosshairPreset {
  id: string;
  name: string;
  player: string;
  region: string;
  code: string;
  color: string;
  dot: boolean;
  innerLength: number;
  innerThickness: number;
  innerOffset: number;
  notesAr: string;
  notesEn: string;
}

export type StreamPlatform = 'Facebook' | 'Twitch' | 'YouTube' | 'Kick' | 'TikTok' | 'Website';

export interface CreatorProfile {
  id: string;
  kind?: 'streamer' | 'team';
  name: string;
  nameAr: string;
  handle: string;
  country: string;
  games: ('wild-rift' | 'lol-pc' | 'valorant')[];
  roleBadgeAr: string;
  roleBadgeEn: string;
  specialtyAr: string;
  specialtyEn: string;
  featured?: boolean;
  verified?: boolean;
  needsLinkReview?: boolean;
  avatarUrl?: string;
  platforms: {
    platform: StreamPlatform;
    url: string;
    label: string;
  }[];
}
