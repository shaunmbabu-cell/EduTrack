const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');

const DATA_FILE = path.join(__dirname, '../data/users.json');

class User {
  static async getAll() {
    try {
      const data = await fs.readFile(DATA_FILE, 'utf-8');
      return JSON.parse(data);
    } catch {
      return {};
    }
  }

  static async save(users) {
    await fs.writeFile(DATA_FILE, JSON.stringify(users, null, 2));
  }

  static async findByEmail(email) {
    const users = await this.getAll();
    return users[Object.keys(users).find(key => users[key].email === email)];
  }

  static async verify(email, password) {
    const user = await this.findByEmail(email);
    if (!user) return null;
    const match = await bcrypt.compare(password, user.password);
    return match ? user : null;
  }

  static async create(email, password, role = 'student') {
    const users = await this.getAll();
    const id = `user_${Date.now()}`;
    const hash = await bcrypt.hash(password, 10);
    users[id] = { id, email, password: hash, role, createdAt: new Date().toISOString() };
    await this.save(users);
    return users[id];
  }
}

module.exports = User;
