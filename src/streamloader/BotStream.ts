import type { StreamInfo } from '../model/Stream';
type LocalChannel = Omit<StreamInfo, 'platform'>;

export type BotChannel = { id: string; name: string; icon: string; ownerName: string };

// Reverse the API's bot + compact UUID format. Human channels have five characters.
export function botId(key: string): string | undefined {
  const match = /^bot([a-f0-9]{8})([a-f0-9]{4})([a-f0-9]{4})([a-f0-9]{4})([a-f0-9]{12})$/.exec(key);
  return match?.slice(1).join('-');
}

export async function botStreams(
  live: { name: string; clients: number }[],
  lookup: (ids: string[]) => Promise<BotChannel[]>
): Promise<LocalChannel[]> {
  const channels = new Map<string, { name: string; clients: number }>();
  for (const stream of live) {
    const id = botId(stream.name);
    if (id) channels.set(id, stream);
  }
  if (!channels.size) return [];
  const bots = await lookup([...channels.keys()]);
  const result: LocalChannel[] = [];
  for (const bot of bots) {
    const channel = channels.get(bot.id);
    if (!channel) continue;
    const nickname = '🤖 ' + bot.name + ' (' + bot.ownerName + ')';
    result.push({
      result: true, keyid: channel.name,
      icon: bot.icon || '', nickname, thumbnail: '', onair: true,
      title: nickname, description: nickname + '의 방송 [공용채널]',
      url: 'https://mycast.xyz/player/' + channel.name, viewer: channel.clients,
    });
  }
  return result;
}
