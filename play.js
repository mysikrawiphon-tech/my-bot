const { SlashCommandBuilder } = require('discord.js');
const { useMainPlayer } = require('discord-player');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('เปิดเพลงจากชื่อเพลงหรือลิงก์ (YouTube/Spotify/SoundCloud)')
    .addStringOption((opt) => opt.setName('query').setDescription('ชื่อเพลงหรือลิงก์').setRequired(true)),

  async execute(interaction) {
    const voiceChannel = interaction.member?.voice?.channel;
    if (!voiceChannel) {
      return interaction.reply({ content: '❌ กรุณาเข้าห้องเสียงก่อนใช้คำสั่งนี้', ephemeral: true });
    }

    await interaction.deferReply();
    const player = useMainPlayer();
    const query = interaction.options.getString('query', true);

    try {
      const { track } = await player.play(voiceChannel, query, {
        nodeOptions: {
          metadata: { channel: interaction.channel },
          selfDeaf: true,
          leaveOnEmpty: true,
          leaveOnEmptyCooldown: 60_000,
          leaveOnEnd: false,
        },
      });

      await interaction.editReply(`✅ เพิ่มเข้าคิวแล้ว: **${track.title}** — ${track.author}`);
    } catch (err) {
      console.error('[play] error:', err);
      await interaction.editReply(`❌ เปิดเพลงไม่สำเร็จ: ${err.message}`);
    }
  },
};
