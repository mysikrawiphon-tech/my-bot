const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { buildVerifyPanelEmbed, buildVerifyButtonRow } = require('../features/verification');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('verify-setup')
    .setDescription('ตั้งค่าห้องยืนยันตัวตน (โพสต์ปุ่มยืนยันตัวตน)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption((opt) =>
      opt.setName('channel').setDescription('ห้องที่จะโพสต์ปุ่มยืนยันตัวตน (ว่าง = ห้องนี้)').setRequired(false),
    ),

  async execute(interaction) {
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    const embed = buildVerifyPanelEmbed(interaction.guild);
    const row = buildVerifyButtonRow();

    await channel.send({ embeds: [embed], components: [row] });
    await interaction.reply({ content: `✅ โพสต์ระบบยืนยันตัวตันที่ ${channel} เรียบร้อยแล้ว`, ephemeral: true });
  },
};
