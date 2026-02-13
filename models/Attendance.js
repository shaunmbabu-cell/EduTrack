const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/attendance.json');

class Attendance {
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

  static async getByStudent(studentId) {
    const records = await this.getAll();
    return records.filter(r => r.studentId === studentId);
  }

  static async getByDate(date) {
    const records = await this.getAll();
    return records.filter(r => r.date === date);
  }

  static async mark(studentId, date, status) {
    const records = await this.getAll();
    const existing = records.findIndex(r => r.studentId === studentId && r.date === date);
    
    const record = { id: `att_${Date.now()}`, studentId, date, status, markedAt: new Date().toISOString() };
    
    if (existing !== -1) {
      records[existing] = record;
    } else {
      records.push(record);
    }
    
    await this.save(records);
    return record;
  }
}

module.exports = Attendance;
