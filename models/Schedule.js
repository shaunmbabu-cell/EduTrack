const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/schedules.json');

class Schedule {
  static async getAll() {
    try {
      const data = await fs.readFile(DATA_FILE, 'utf-8');
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static async save(records) {
    await fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2));
  }

  static async getByDay(day) {
    const records = await this.getAll();
    return records.filter(r => r.day === day);
  }

  static async add(day, time, subject, room) {
    const records = await this.getAll();
    const schedule = {
      id: `schedule_${Date.now()}`,
      day,
      time,
      subject,
      room,
      addedAt: new Date().toISOString()
    };
    records.push(schedule);
    await this.save(records);
    return schedule;
  }

  static async delete(id) {
    let records = await this.getAll();
    const filtered = records.filter(r => r.id !== id);
    await this.save(filtered);
    return filtered.length < records.length;
  }

  static getDaysOfWeek() {
    return ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  }
}

module.exports = Schedule;
