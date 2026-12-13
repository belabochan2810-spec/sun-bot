const express = require('express');
const { Client, GatewayIntentBits } = require('discord.js');
const { joinVoiceChannel, VoiceConnectionStatus, entersState } = require('@discordjs/voice');

const app = express();
const PORT = process.env.PORT || 3000;
app.get('/', (req, res) => res.send('Bot dang hoat dong'));
app.listen(PORT, () => console.log(`Web server running on port ${PORT}`));

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates
  ]
});

// THAY THÔNG TIN CỦA BẠN VÀO ĐÂY
const TOKEN = 'MTU4MTQwNjEzNTgzMzk4NTA2Ng.GpG9RY.euVqF9G46HImHnywXuldc9WtqgeD6jAaQhTVNc';
const GUILD_ID = '1581205731242279072';
const VOICE_CHANNEL_ID = 'ID_KÊNH_VOICE';

async function connectVoice() {
  try {
    const guild = await client.guilds.fetch(GUILD_ID);
    const channel = await guild.channels.fetch(VOICE_CHANNEL_ID);

    if (!channel || !channel.isVoiceBased()) {
      console.error('Không tìm thấy kênh voice hợp lệ.');
      return;
    }

    const connection = joinVoiceChannel({
      channelId: channel.id,
      guildId: guild.id,
      adapterCreator: guild.voiceAdapterCreator,
      selfDeaf: true,
      selfMute: true
    });

    connection.on(VoiceConnectionStatus.Disconnected, async () => {
      try {
        await Promise.race([
          entersState(connection, VoiceConnectionStatus.Signalling, 5000),
          entersState(connection, VoiceConnectionStatus.Connecting, 5000)
        ]);
      } catch {
        connection.destroy();
        setTimeout(connectVoice, 5000);
      }
    });

    console.log(`Đã vào kênh voice: ${channel.name}`);
  } catch (err) {
    console.error('Lỗi kết nối voice:', err);
    setTimeout(connectVoice, 10000);
  }
}

client.once('ready', () => {
  console.log(`Online: ${client.user.tag}`);
  connectVoice();
});

client.login(TOKEN);
