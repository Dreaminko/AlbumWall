import type { Album } from "@/types/album";

export interface AlbumTag {
  id: string;
  type: "artist" | "genre";
  value: string;
}

function normalizeTagKey(value: string): string {
  return value.toLocaleLowerCase();
}

function isMixedCase(value: string): boolean {
  return value !== value.toLocaleUpperCase() && value !== value.toLocaleLowerCase();
}

export function splitGenres(genre: string | undefined): string[] {
  if (!genre) return [];

  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of genre.split(/[\/／]/)) {
    const trimmed = part.trim();
    if (!trimmed) continue;

    const key = normalizeTagKey(trimmed);
    if (seen.has(key)) continue;

    seen.add(key);
    result.push(trimmed);
  }

  return result;
}

export function getAlbumTags(albums: Album[]): AlbumTag[] {
  const tags = new Map<string, AlbumTag & { count: number }>();

  for (const album of albums) {
    const artist = album.artist?.trim();
    if (artist) {
      const id = `artist:${artist}`;
      const existing = tags.get(id);
      if (existing) existing.count++;
      else tags.set(id, { id, type: "artist", value: artist, count: 1 });
    }

    for (const genre of splitGenres(album.genre)) {
      const id = `genre:${normalizeTagKey(genre)}`;
      const existing = tags.get(id);
      if (existing) {
        existing.count++;
        if (!isMixedCase(existing.value) && isMixedCase(genre)) {
          existing.value = genre;
        }
      } else {
        tags.set(id, { id, type: "genre", value: genre, count: 1 });
      }
    }
  }

  return [...tags.values()].sort((a, b) => b.count - a.count);
}

export function filterAlbums(albums: Album[], tag: AlbumTag | null): Album[] {
  if (!tag) return albums;

  if (tag.type === "genre") {
    const targetKey = normalizeTagKey(tag.value.trim());
    return albums.filter((album) =>
      splitGenres(album.genre).some((genre) => normalizeTagKey(genre) === targetKey),
    );
  }

  return albums.filter((album) => album.artist?.trim() === tag.value);
}
