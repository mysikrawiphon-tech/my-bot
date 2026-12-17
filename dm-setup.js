const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const guildSettings = require('../utils/guildSettings');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dm-setup')
    .setDescription('กำหนดห้องที่อนุญาตให้ใช้คำสั่ง /dm-broadcast ได้ (เพื่อความปลอดภัย)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addChannelOption((o) => o.setName('channel').setDescription('ห้องที่อนุญาต').setRequired(true)),

  async execute(interaction) {
    const channel = interaction.options.getChannel('channel', true);
    guildSettings.setGuild(interaction.guild.id, { dmChannelId: channel.id });
    await interaction.reply({ content: `✅ ตั้งค่าแล้ว: ใช้ /dm-broadcast ได้เฉพาะในห้อง ${channel} เท่านั้น`, ephemeral: true });
  },
};
