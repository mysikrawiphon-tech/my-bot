const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const guildSettings = require('../utils/guildSettings');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rules')
    .setDescription('จัดการคำต้องห้ามของเซิร์ฟเวอร์ (AI จะเตือนอัตโนมัติเมื่อเจอ)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((s) =>
      s.setName('add').setDescription('เพิ่มคำต้องห้าม').addStringOption((o) => o.setName('word').setDescription('คำ/วลี').setRequired(true)),
    )
    .addSubcommand((s) =>
      s.setName('remove').setDescription('ลบคำต้องห้าม').addStringOption((o) => o.setName('word').setDescription('คำ/วลี').setRequired(true)),
    )
    .addSubcommand((s) => s.setName('list').setDescription('ดูคำต้องห้ามทั้งหมด')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const settings = guildSettings.getGuild(interaction.guild.id);
    const words = new Set(settings.bannedWords || []);

    if (sub === 'list') {
      return interaction.reply({ content: words.size ? [...words].join(', ') : 'ยังไม่มีคำต้องห้ามที่ตั้งไว้', ephemeral: true });
    }

    const word = interaction.options.getString('word', true);
    if (sub === 'add') words.add(word);
    if (sub === 'remove') words.delete(word);

    guildSettings.setGuild(interaction.guild.id, { bannedWords: [...words] });
    return interaction.reply({ content: `✅ อัปเดตรายการคำต้องห้ามแล้ว (${sub}: ${word})`, ephemeral: true });
  },
};
