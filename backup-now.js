const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { runBackup } = require('../features/autoBackup');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('backup-now')
    .setDescription('สำรองข้อมูลเซิร์ฟเวอร์ (ห้อง/ยศ/สมาชิก) ทันที')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction, client) {
    await interaction.deferReply({ ephemeral: true });
    const result = await runBackup(interaction.guild, client);
    await interaction.editReply(
      `✅ สำรองข้อมูลสำเร็จ: ${result.channels.length} ห้อง, ${result.roles.length} ยศ, ${result.members.length} สมาชิก`,
    );
  },
};
