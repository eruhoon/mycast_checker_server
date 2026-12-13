import assert from 'node:assert/strict';
import test from 'node:test';
import { botId, botStreams } from '../src/streamloader/BotStream.ts';

test('ordinary or malformed keys skip bot queries', async () => {
  for (const name of ['abcde', 'bot12', 'bot' + 'g'.repeat(32), 'bot' + '0'.repeat(33)]) {
    assert.deepEqual(await botStreams([{ name, clients: 1 }], () => assert.fail()), []);
  }
});

test('two bots with the same owner stay distinct, unlisted IDs are ignored', async () => {
  const live = ['1','2','3'].map((c, i) => ({ name: 'bot' + c.repeat(32), clients: i + 1 }));
  const streams = await botStreams(live, async ids => {
    assert.equal(ids[0], '11111111-1111-1111-1111-111111111111');
    return ids.slice(0, 2).map(id => ({ id, name: 'radio', icon: 'icon', ownerName: 'owner' }));
  });
  assert.equal(streams.length, 2);
  streams.forEach((s, i) => {
    assert.equal(s.keyid, live[i].name);
    assert.equal(s.viewer, i + 1);
    assert.equal(s.title, '🤖 radio (owner)');
    assert.ok(s.url.endsWith('/' + s.keyid));
    assert.equal(botId(s.keyid).length, 36);
  });
});
