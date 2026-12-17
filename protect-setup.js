// ===== Auto-setup คำสั่งป้องกันทั้งหมด (ข้อ 1.8) =====
// รันคำสั่งนี้ครั้งเดียวตอนเพิ่มบอทเข้าเซิร์ฟเวอร์ใหม่: บอทจะสร้างห้อง log, ยศยืนยันตัวตน,
// และโพสต์ปุ่มยืนยันตัวตนให้อัตโนมัติ ไม่ต้องตั้งค่าอะไรเองใน .env อีก
const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const guildSettings = require('../utils/guildSettings');
const { buildVerifyPanelEmbed, buildVerifyButtonRow } = require('../features/verification');

async function findOrCreateChannel(guild, name) {
  let channel = guild.channels.cache.find((c) => c.name === name && c.type === ChannelType.GuildText);
  if (!channel) {
    channel = await guild.channels.create({
      name,
      type: ChannelType.GuildText,
      permissionOverwrites: [{ id: guild.roles.everyone.id, deny: [PermissionFlagsBits.SendMessages] }],
    });
  }
  return channel;
}

async function findOrCreateRole(guild, name) {
  let role = guild.roles.cache.find((r) => r.name === name);
  if (!role) {
    role = await guild.roles.create({ name, color: 0x57f287, reason: 'Auto-setup: ยศยืนยันตัวตน' });
  }
  return role;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('protect-setup')
    .setDescription('ตั้งค่าระบบป้องกันทั้งหมดอัตโนมัติ (log, anti-nuke, ยืนยันตัวตน) ในคำสั่งเดียว')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    const guild = interaction.guild;

    const joinLog = await findOrCreateChannel(guild, 'log-สมาชิกใหม่');
    const securityLog = await findOrCreateChannel(guild, 'log-ความปลอดภัย');
    const backupLog = await findOrCreateChannel(guild, 'log-สำรองข้อมูล');
    const verifyRole = await findOrCreateRole(guild, 'Verified');
    const verifyChannel = await findOrCreateChannel(guild, 'ยืนยันตัวตน');

    guildSettings.setGuild(guild.id, {
      verifyRoleId: verifyRole.id,
      logChannels: { join: joinLog.id, security: securityLog.id, backup: backupLog.id },
    });

    const embed = buildVerifyPanelEmbed(guild);
    const row = buildVerifyButtonRow();
    await verifyChannel.send({ embeds: [embed], components: [row] });

    await interaction.editReply(
      '✅ ตั้งค่าระบบป้องกันอัตโนมัติเสร็จสมบูรณ์!\n\n' +
        `• ห้องยืนยันตัวตน: ${verifyChannel}\n` +
        `• ยศที่จะได้รับ: ${verifyRole}\n` +
        `• ห้อง log สมาชิกใหม่: ${joinLog}\n` +
        `• ห้อง log ความปลอดภัย (anti-nuke/anti-spam): ${securityLog}\n` +
        `• ห้อง log สำรองข้อมูล: ${backupLog}\n\n` +
        'ปรับแก้ชื่อห้อง/ยศ หรือสิทธิ์การมองเห็นได้ตามสบายภายหลัง ระบบจะยังจำ ID เดิมไว้ให้',
    );
  },
};
