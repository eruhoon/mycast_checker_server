import { User } from '../model/User';

import type { BotChannel } from '../streamloader/BotStream';

export interface IUserAsyncLoader {
  getBotChannels?(ids: string[]): Promise<BotChannel[]>;
  getUsers(): Promise<User[]>;
  getUserByPrivKey(privKey: string): Promise<User | null>;
}
