// Riot's current Wild Rift ability preview clips are kept in JSON for source review.
import videoData from './wildRiftAbilityVideos.json';

export type WildRiftVideoSlot = 'P' | '1' | '2' | '3' | '4';

export const WR_ABILITY_VIDEOS = videoData as Record<string, Partial<Record<WildRiftVideoSlot, string>>>;

export function getWildRiftAbilityVideo(champId: string, slot: string): string | undefined {
  const entry = WR_ABILITY_VIDEOS[champId];
  if (!entry) return undefined;
  const key = slot === 'P' ? 'P' : (['1', '2', '3', '4'] as const).find((s) => s === slot);
  return key ? entry[key] : undefined;
}
