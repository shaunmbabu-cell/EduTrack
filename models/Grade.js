const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/grades.json');

class Grade {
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

  static async add(studentId, subject, marks) {
    const records = await this.getAll();
    const grade = {
      id: `grade_${Date.now()}`,
      studentId,
      subject,
      marks: parseFloat(marks),
      grade: this.getGrade(parseFloat(marks)),
      addedAt: new Date().toISOString()
    };
    records.push(grade);
    await this.save(records);
    return grade;
  }

  static getGrade(marks) {
    if (marks >= 90) return 'A+';
    if (marks >= 80) return 'A';
    if (marks >= 70) return 'B';
    if (marks >= 60) return 'C';
    if (marks >= 50) return 'D';
    return 'F';
  }

  static async delete(id) {
    let records = await this.getAll();
    const filtered = records.filter(r => r.id !== id);
    await this.save(filtered);
    return filtered.length < records.length;
  }
}

module.exports = Grade;
