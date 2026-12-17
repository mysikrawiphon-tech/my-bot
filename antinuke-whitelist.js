const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { whitelist } = require('../features/antinuke');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('antinuke-whitelist')
    .setDescription('จัดการรายชื่อบอท/ผู้ใช้ที่ไม่ต้องตรวจสอบโดยระบบ anti-nuke')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand((s) =>
      s
        .setName('add')
        .setDescription('เพิ่มเข้ารายชื่อยกเว้น')
        .addUserOption((o) => o.setName('user').setDescription('บอทหรือผู้ใช้').setRequired(true)),
    )
    .addSubcommand((s) =>
      s
        .setName('remove')
        .setDescription('ลบออกจากรายชื่อยกเว้น')
        .addUserOption((o) => o.setName('user').setDescription('บอทหรือผู้ใช้').setRequired(true)),
    )
    .addSubcommand((s) => s.setName('list').setDescription('ดูรายชื่อยกเว้นทั้งหมด')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const ids = whitelist.get('ids', []);

    if (sub === 'list') {
      return interaction.reply({
        content: ids.length ? ids.map((id) => `<@${id}>`).join('\n') : 'ยังไม่มีรายชื่อยกเว้น',
        ephemeral: true,
      });
    }

    const user = interaction.options.getUser('user');
    if (sub === 'add') {
      if (!ids.includes(user.id)) ids.push(user.id);
      whitelist.set('ids', ids);
      return interaction.reply({ content: `✅ เพิ่ม ${user} เข้ารายชื่อยกเว้น anti-nuke แล้ว`, ephemeral: true });
    }

    if (sub === 'remove') {
      whitelist.set('ids', ids.filter((id) => id !== user.id));
      return interaction.reply({ content: `✅ ลบ ${user} ออกจากรายชื่อยกเว้นแล้ว`, ephemeral: true });
    }
  },
};
