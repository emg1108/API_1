import { config, slack } from '../config/clients';

export class SlackService {
  async sendMessage(channelId: string, text: string, blocks?: any) {
    const result = await slack.chat.postMessage({
      channel: channelId,
      text: text,
      blocks: blocks,
    });
    return result;
  }

  async postNotification(channelId: string, message: string) {
    return this.sendMessage(channelId, `🔔 *Notification*\n${message}`);
  }

  async listChannels() {
    const result = await slack.conversations.list();
    return result.channels || [];
  }
}

export const slackService = new SlackService();
