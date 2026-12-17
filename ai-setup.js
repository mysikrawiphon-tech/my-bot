const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const guildSettings = require('../utils/guildSettings');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ai-setup')
    .setDescription('ตั้งค่าห้องที่ให้ AI ตอบแชทแบบเรียลไทม์โดยไม่ต้องแท็กบอท')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((s) =>
      s
        .setName('add')
        .setDescription('เพิ่มห้องให้ AI ตอบอัตโนมัติ')
        .addChannelOption((o) => o.setName('channel').setDescription('ห้องที่ต้องการ').setRequired(true)),
    )
    .addSubcommand((s) =>
      s
        .setName('remove')
        .setDescription('เอาห้องออกจากรายการ')
        .addChannelOption((o) => o.setName('channel').setDescription('ห้องที่ต้องการ').setRequired(true)),
    )
    .addSubcommand((s) => s.setName('list').setDescription('ดูรายการห้องทั้งหมด')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const settings = guildSettings.getGuild(interaction.guild.id);
    const channels = new Set(settings.aiChannels || []);

    if (sub === 'list') {
      return interaction.reply({
        content: channels.size ? [...channels].map((id) => `<#${id}>`).join('\n') : 'ยังไม่ได้ตั้งค่าห้องใดๆ (AI จะตอบเฉพาะตอนถูกแท็ก)',
        ephemeral: true,
      });
    }

    const channel = interaction.options.getChannel('channel', true);
    if (sub === 'add') channels.add(channel.id);
    if (sub === 'remove') channels.delete(channel.id);

    guildSettings.setGuild(interaction.guild.id, { aiChannels: [...channels] });
    return interaction.reply({ content: `✅ อัปเดตรายการห้อง AI chat แล้ว (${sub})`, ephemeral: true });
  },
};
