const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const config = require('./utils/config');

if (MTU4MzAxNzM0OTU2Nzc1MDI1OA.Gwcgsv.6c69FfWew9RmldYfinwdpUUyKijWYE2MzKbqPg) {
  console.error('❌ ไม่พบ BOT_TOKEN กรุณาตั้งค่าใน .env (หรือ Secrets ของโฮสต์) ก่อนรันบอท');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildInvites,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel, Partials.Message, Partials.Reaction],
});

client.commands = new Collection();
client.cooldowns = new Collection();

// ---------- โหลด Slash Commands ----------
const commandsPath = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsPath).filter((f) => f.endsWith('.js'))) {
  const command = require(path.join(commandsPath, file));
  if (command?.data?.name) {
    client.commands.set(command.data.name, command);
  }
}

// ---------- โหลด Events ----------
const eventsPath = path.join(__dirname, 'events');
for (const file of fs.readdirSync(eventsPath).filter((f) => f.endsWith('.js'))) {
  const event = require(path.join(eventsPath, file));
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args, client));
  } else {
    client.on(event.name, (...args) => event.execute(...args, client));
  }
}

// ---------- ระบบที่ทำงานเบื้องหลัง (ฟีเจอร์ต่างๆ) ----------
require('./features/antinuke')(client);
require('./features/antispam')(client);
require('./features/inviteTracker')(client);
require('./features/autoBackup')(client);
require('./features/musicPlayer')(client);
require('./features/aiChat')(client);
require('./features/voice247')(client);

// ---------- Web server เล็กๆ ไว้ keep-alive บนโฮสต์ฟรี (UptimeRobot ปิงได้) ----------
try {
  const express = require('express');
  const app = express();
  app.get('/', (_req, res) => res.send('✅ Discord bot is running.'));
  app.listen(config.port, () => console.log(`[web] keep-alive server on port ${config.port}`));
} catch (err) {
  console.warn('[web] ข้ามการรัน express server:', err.message);
}

process.on('unhandledRejection', (err) => console.error('[unhandledRejection]', err));
process.on('uncaughtException', (err) => console.error('[uncaughtException]', err));

client.login(MTU4MzAxNzM0OTU2Nzc1MDI1OA.Gwcgsv.6c69FfWew9RmldYfinwdpUUyKijWYE2MzKbqPg);
