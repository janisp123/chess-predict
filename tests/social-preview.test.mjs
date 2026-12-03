import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

test('a crawler can discover the local wide Chess share image from static HTML', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  const imageURL = 'https://chess.paegle.dev/social/chess-predict-v1.jpg';
  for (const [key, value] of Object.entries({
    'og:title': 'Chess Predict',
    'og:type': 'website',
    'og:url': 'https://chess.paegle.dev/',
    'og:image': imageURL,
    'og:image:type': 'image/jpeg',
    'og:image:width': '1200',
    'og:image:height': '630',
  })) assert.ok(head.includes(`<meta property="${key}" content="${value}">`), key);
  assert.match(head, /<meta property="og:image:alt" content="[^"]+">/);
  assert.ok(head.includes('<meta name="twitter:card" content="summary_large_image">'));
  assert.ok(head.includes(`<meta name="twitter:image" content="${imageURL}">`));
  const image = readFileSync(new URL('../public/social/chess-predict-v1.jpg', import.meta.url));
  assert.equal(image.readUInt16BE(0), 0xffd8, 'JPEG starts with the expected signature');
  assert.ok(image.length < 200_000, 'small enough for fast preview loading');
});
