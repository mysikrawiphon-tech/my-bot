const { SlashCommandBuilder } = require('discord.js');
const { useQueue } = require('discord-player');
const { voice247DB } = require('../features/musicPlayer');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('music')
    .setDescription('คำสั่งควบคุมเพลง')
    .addSubcommand((s) => s.setName('skip').setDescription('ข้ามเพลงปัจจุบัน'))
    .addSubcommand((s) => s.setName('stop').setDescription('หยุดเพลงและล้างคิวทั้งหมด'))
    .addSubcommand((s) => s.setName('pause').setDescription('หยุดเพลงชั่วคราว'))
    .addSubcommand((s) => s.setName('resume').setDescription('เล่นเพลงต่อ'))
    .addSubcommand((s) => s.setName('queue').setDescription('ดูคิวเพลงทั้งหมด'))
    .addSubcommand((s) =>
      s
        .setName('247')
        .setDescription('เปิด/ปิด โหมดอยู่ในห้องเสียงตลอด 24/7')
        .addStringOption((o) =>
          o
            .setName('mode')
            .setDescription('on = เปิด, off = ปิด')
            .setRequired(true)
            .addChoices({ name: 'เปิด (on)', value: 'on' }, { name: 'ปิด (off)', value: 'off' }),
        ),
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const queue = useQueue(interaction.guild.id);

    if (sub === '247') {
      const mode = interaction.options.getString('mode', true);
      if (mode === 'on') {
        const voiceChannel = interaction.member?.voice?.channel;
        if (!voiceChannel) {
          return interaction.reply({ content: '❌ กรุณาเข้าห้องเสียงก่อน', ephemeral: true });
        }
        voice247DB.set(interaction.guild.id, { channelId: voiceChannel.id, textChannelId: interaction.channel.id });
        if (queue) {
          queue.options.leaveOnEmpty = false;
          queue.options.leaveOnEnd = false;
        }
        return interaction.reply(`✅ เปิดโหมด 24/7 แล้ว บอทจะอยู่ใน ${voiceChannel} ตลอด แม้ไม่มีเพลงเล่นหรือบอทรีสตาร์ท`);
      } else {
        voice247DB.delete(interaction.guild.id);
        if (queue) {
          queue.options.leaveOnEmpty = true;
          queue.options.leaveOnEnd = true;
        }
        return interaction.reply('✅ ปิดโหมด 24/7 แล้ว');
      }
    }

    if (!queue || !queue.currentTrack) {
      return interaction.reply({ content: '❌ ตอนนี้ไม่มีเพลงกำลังเล่นอยู่', ephemeral: true });
    }

    switch (sub) {
      case 'skip':
        queue.node.skip();
        return interaction.reply('⏭️ ข้ามเพลงแล้ว');
      case 'stop':
        queue.delete();
        return interaction.reply('⏹️ หยุดเพลงและล้างคิวแล้ว');
      case 'pause':
        queue.node.setPaused(true);
        return interaction.reply('⏸️ หยุดเพลงชั่วคราว');
      case 'resume':
        queue.node.setPaused(false);
        return interaction.reply('▶️ เล่นเพลงต่อแล้ว');
      case 'queue': {
        const tracks = queue.tracks.toArray();
        const list = tracks.slice(0, 10).map((t, i) => `${i + 1}. ${t.title} — ${t.author}`).join('\n') || '(ว่าง)';
        return interaction.reply(
          `🎶 กำลังเล่น: **${queue.currentTrack.title}**\n\n**คิวถัดไป:**\n${list}`,
        );
      }
    }
  },
};
