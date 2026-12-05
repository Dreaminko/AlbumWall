import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

// Compile the pure module in memory so the suite also works on Node 22.
const source = await readFile(new URL('../src/lib/album-filters.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2017 } });
const { splitGenres, getAlbumTags, filterAlbums } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

const albums = [
  { slug: 'a', artist: ' Dijon ', genre: 'R&B / r&b / ' },
  { slug: 'b', artist: 'Dijon', genre: 'R&B / SOUL' },
  { slug: 'c', artist: 'Tyler, the Creator', genre: 'Soul/R&B' },
  { slug: 'd', artist: 'R&B', genre: ' ' },
  { slug: 'e', artist: 'Orchestra / Miku', genre: 'Symphony／Pop' },
];

test('splits slash-delimited genres, deduplicates case-insensitively and sorts by frequency', () => {
  assert.deepEqual(splitGenres('R&B / r&b / '), ['R&B']);
  assert.deepEqual(splitGenres('Symphony／Pop'), ['Symphony', 'Pop']);
  assert.deepEqual(getAlbumTags(albums).map(({ type, value }) => [type, value]), [
    ['genre', 'R&B'],
    ['artist', 'Dijon'],
    ['genre', 'Soul'],
    ['artist', 'Tyler, the Creator'],
    ['artist', 'R&B'],
    ['artist', 'Orchestra / Miku'],
    ['genre', 'Symphony'],
    ['genre', 'Pop'],
  ]);
});

test('matches individual genres across multi-genre albums while keeping artists exact', () => {
  const tags = getAlbumTags(albums);
  assert.deepEqual(filterAlbums(albums, tags.find(t => t.type === 'genre' && t.value === 'R&B')).map(a => a.slug), ['a', 'b', 'c']);
  assert.deepEqual(filterAlbums(albums, tags.find(t => t.type === 'genre' && t.value === 'Soul')).map(a => a.slug), ['b', 'c']);
  assert.deepEqual(filterAlbums(albums, tags.find(t => t.type === 'artist' && t.value === 'R&B')).map(a => a.slug), ['d']);
  assert.deepEqual(filterAlbums(albums, tags.find(t => t.type === 'artist' && t.value === 'Dijon')).map(a => a.slug), ['a', 'b']);
  assert.deepEqual(filterAlbums(albums, tags.find(t => t.type === 'artist' && t.value === 'Orchestra / Miku')).map(a => a.slug), ['e']);
  assert.equal(new Set(tags.map(t => t.id)).size, 8);
});

test('clearing returns all albums, including missing genres; empty input is supported', () => {
  assert.deepEqual(filterAlbums(albums, null), albums);
  assert.deepEqual(getAlbumTags([{ artist: 'Solo' }]).map(t => t.value), ['Solo']);
  assert.deepEqual(getAlbumTags([]), []);
  assert.deepEqual(filterAlbums(albums, { id: 'genre:jazz', type: 'genre', value: 'Jazz' }), []);
});
