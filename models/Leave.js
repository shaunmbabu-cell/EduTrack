const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/leaves.json');

class Leave {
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

  static async getPending() {
    const records = await this.getAll();
    return records.filter(r => r.status === 'pending');
  }

  static async apply(studentId, startDate, endDate, reason) {
    const records = await this.getAll();
    const leave = {
      id: `leave_${Date.now()}`,
      studentId,
      startDate,
      endDate,
      reason,
      status: 'pending',
      appliedAt: new Date().toISOString()
    };
    records.push(leave);
    await this.save(records);
    return leave;
  }

  static async updateStatus(id, status) {
    let records = await this.getAll();
    const index = records.findIndex(r => r.id === id);
    if (index === -1) return null;
    records[index].status = status;
    records[index].updatedAt = new Date().toISOString();
    await this.save(records);
    return records[index];
  }
}

module.exports = Leave;
