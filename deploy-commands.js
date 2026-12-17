// รันไฟล์นี้ครั้งเดียว (หรือทุกครั้งที่แก้/เพิ่มคำสั่งใหม่) เพื่อลงทะเบียน Slash Command กับ Discord
// วิธีรัน: npm run deploy-commands
const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');
const config = require('./utils/config');

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsPath).filter((f) => f.endsWith('.js'))) {
  const command = require(path.join(commandsPath, file));
  if (command?.data) commands.push(command.data.toJSON());
}

const rest = new REST().setToken(config.token);

(async () => {
  try {
    console.log(`กำลังลงทะเบียน ${commands.length} slash command(s)...`);

    if (config.devGuildId) {
      // ลงเฉพาะเซิร์ฟเวอร์เดียว - อัปเดตทันที เหมาะกับตอนพัฒนา/ทดสอบ
      await rest.put(
        Routes.applicationGuildCommands(config.clientId, config.devGuildId),
        { body: commands },
      );
      console.log(`✅ ลงทะเบียนคำสั่งกับกิลด์ ${config.devGuildId} สำเร็จ (อัปเดตทันที)`);
    } else {
      // ลงแบบ global - ใช้ได้ทุกเซิร์ฟเวอร์ที่เชิญบอทเข้า แต่ใช้เวลาประมาณ 1 ชั่วโมงกว่าจะอัปเดตทั่วถึง
      await rest.put(Routes.applicationCommands(config.clientId), { body: commands });
      console.log('✅ ลงทะเบียนคำสั่งแบบ Global สำเร็จ (รอได้สูงสุดประมาณ 1 ชั่วโมง)');
    }
  } catch (err) {
    console.error('❌ ลงทะเบียนคำสั่งไม่สำเร็จ:', err);
  }
})();
