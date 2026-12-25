import 'dotenv/config';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../server/app.ts';
import { ensureDatabaseSeeded } from '../server/db/seed.ts';
import { closeDatabase } from '../src/db/index.ts';
import { setPlacePhotoFetcherForTests } from '../server/services/placePhotoService.ts';

const app = createApp();

// Minimal fake of the two MediaWiki API calls (formatversion=2)
function fakeWikipedia(url: string): unknown {
  const params = new URL(url).searchParams;
  const titles = (params.get('titles') ?? '').split('|');
  if (params.get('prop') === 'pageimages') {
    assert.equal(params.get('pilicense'), 'free', 'Only free-licensed lead images may be requested');
    return {
      query: {
        normalized: [{ from: 'Kek_Lok_Si', to: 'Kek Lok Si' }],
        redirects: [{ from: 'Petronas Towers', to: 'Petronas Twin Towers' }],
        pages: titles.map((t) =>
          t === 'Kek Lok Si'
            ? { title: 'Kek Lok Si', pageimage: 'Kek_Lok_Si_Temple.jpg' }
            : t === 'Petronas Towers'
              ? { title: 'Petronas Twin Towers', pageimage: 'Petronas_Twin_Towers.jpg' }
              : t === 'Batu Caves'
                ? { title: 'Batu Caves', pageimage: 'Non_free_logo.png' }
                : { title: t, missing: true }
        ),
      },
    };
  }
  // imageinfo
  return {
    query: {
      pages: titles.map((t) => {
        if (t === 'File:Non_free_logo.png') {
          return {
            title: 'File:Non free logo.png',
            imageinfo: [
              {
                thumburl: 'https://upload.wikimedia.org/x.png',
                descriptionurl: 'https://en.wikipedia.org/wiki/File:Non_free_logo.png',
                extmetadata: { LicenseShortName: { value: 'Fair use' } },
              },
            ],
          };
        }
        return {
          title: t,
          imageinfo: [
            {
              thumburl: `https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/${t.slice(5)}/1280px-${t.slice(5)}`,
              descriptionurl: `https://commons.wikimedia.org/wiki/${t}`,
              extmetadata: {
                Artist: { value: '<a href="//commons.wikimedia.org/wiki/User:Example">Example Photographer</a>' },
                LicenseShortName: { value: 'CC BY-SA 4.0' },
                LicenseUrl: { value: 'https://creativecommons.org/licenses/by-sa/4.0' },
              },
            },
          ],
        };
      }),
    },
  };
}

describe('Real place photos (Wikimedia Commons)', () => {
  before(async () => {
    await ensureDatabaseSeeded();
  });
  after(async () => {
    setPlacePhotoFetcherForTests(null);
    await closeDatabase();
  });

  it('14a. Returns free-licensed photos with photographer and licence credits', async () => {
    setPlacePhotoFetcherForTests(async (url) => fakeWikipedia(url));
    const res = await request(app).get('/api/place-photos');
    assert.equal(res.status, 200);

    const photos = Object.values(res.body.attractions) as Array<{
      url: string;
      author: string;
      license: string;
      sourceUrl: string;
    }>;
    assert.equal(photos.length, 2, 'Kek Lok Si and Petronas Towers have photos; Batu Caves (non-free) is skipped');
    for (const p of photos) {
      assert.ok(p.url.startsWith('https://upload.wikimedia.org/'), 'Images only from Wikimedia');
      assert.equal(p.author, 'Example Photographer', 'HTML is stripped from the credit');
      assert.equal(p.license, 'CC BY-SA 4.0');
      assert.ok(p.sourceUrl.startsWith('https://'));
    }
  });

  it('14b. Falls back to illustrations (empty map) when Wikipedia is unreachable', async () => {
    setPlacePhotoFetcherForTests(async () => {
      throw new Error('offline');
    });
    const res = await request(app).get('/api/place-photos');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.destinations, {});
    assert.deepEqual(res.body.attractions, {});
  });
});
