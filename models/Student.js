const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/students.json');

class Student {
  static async getAll(search = '') {
    try {
      const data = await fs.readFile(DATA_FILE, 'utf-8');
      let students = JSON.parse(data);
      if (search) {
        const q = search.toLowerCase();
        students = students.filter(s => 
          s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q)
        );
      }
      return students;
    } catch {
      return [];
    }
  }

  static async getById(id) {
    const students = await this.getAll();
    return students.find(s => s.id === id);
  }

  static async save(students) {
    await fs.writeFile(DATA_FILE, JSON.stringify(students, null, 2));
  }

  static async create(data) {
    const students = await this.getAll();
    const student = {
      id: `student_${Date.now()}`,
      ...data,
      createdAt: new Date().toISOString()
    };
    students.push(student);
    await this.save(students);
    return student;
  }

  static async update(id, data) {
    let students = await this.getAll();
    const index = students.findIndex(s => s.id === id);
    if (index === -1) return null;
    students[index] = { ...students[index], ...data, updatedAt: new Date().toISOString() };
    await this.save(students);
    return students[index];
  }

  static async delete(id) {
    let students = await this.getAll();
    const filtered = students.filter(s => s.id !== id);
    await this.save(filtered);
    return filtered.length < students.length;
  }
}

module.exports = Student;
