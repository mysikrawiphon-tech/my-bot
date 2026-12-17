// ===== ฟังก์ชัน DM ส่วนตัวแบบจำกัด (ข้อ 8) =====
// ใช้ได้เฉพาะห้องที่กำหนดไว้ (/dm-setup), ส่งได้สูงสุด 100 ข้อความต่อครั้ง, ส่ง 1 ข้อความ/วินาที
// ใช้สำหรับส่งประกาศ/แจ้งเตือนถึงสมาชิกในเซิร์ฟเวอร์ของตัวเองเท่านั้น
const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const guildSettings = require('../utils/guildSettings');

const MAX_RECIPIENTS = 100;
const DELAY_MS = 1000;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dm-broadcast')
    .setDescription(`ส่ง DM ถึงสมาชิกที่มียศที่กำหนด (สูงสุด ${MAX_RECIPIENTS} คน/ครั้ง, ส่งช้าๆ 1 ข้อความ/วิ)`)
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addRoleOption((o) => o.setName('role').setDescription('ส่งถึงสมาชิกที่มียศนี้').setRequired(true))
    .addStringOption((o) => o.setName('message').setDescription('ข้อความที่จะส่ง').setRequired(true)),

  async execute(interaction) {
    const allowedChannelId = guildSettings.getGuild(interaction.guild.id).dmChannelId;
    if (!allowedChannelId || interaction.channel.id !== allowedChannelId) {
      return interaction.reply({
        content: `❌ ใช้คำสั่งนี้ได้เฉพาะในห้องที่กำหนดเท่านั้น (ตั้งค่าด้วย /dm-setup) ${
          allowedChannelId ? `— ห้องที่อนุญาต: <#${allowedChannelId}>` : ''
        }`,
        ephemeral: true,
      });
    }

    const role = interaction.options.getRole('role', true);
    const text = interaction.options.getString('message', true);

    await interaction.guild.members.fetch();
    const targets = role.members.map((m) => m.user).slice(0, MAX_RECIPIENTS);

    if (!targets.length) {
      return interaction.reply({ content: '❌ ไม่มีสมาชิกที่มียศนี้', ephemeral: true });
    }

    await interaction.reply({
      content: `📨 กำลังส่ง DM ถึง ${targets.length} คน (ประมาณ ${targets.length} วินาที) จะแจ้งผลเมื่อเสร็จ...`,
      ephemeral: true,
    });

    let success = 0;
    let failed = 0;

    for (const user of targets) {
      try {
        await user.send(`📢 **ข้อความจาก ${interaction.guild.name}:**\n${text}`);
        success += 1;
      } catch {
        failed += 1;
      }
      await sleep(DELAY_MS);
    }

    await interaction.followUp({
      content: `✅ ส่งเสร็จแล้ว: สำเร็จ ${success} คน, ส่งไม่ได้ ${failed} คน (อาจปิดรับ DM จากสมาชิกนอกเซิร์ฟเวอร์)`,
      ephemeral: true,
    });
  },
};
