const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname);

const files = {
  users: path.join(DATA_DIR, 'users.json'),
  projects: path.join(DATA_DIR, 'projects.json'),
  updates: path.join(DATA_DIR, 'updates.json'),
  attendance: path.join(DATA_DIR, 'attendance.json')
};

// Initialize files if they don't exist
Object.values(files).forEach(file => {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify([]));
  }
});

const readData = (key) => JSON.parse(fs.readFileSync(files[key], 'utf8'));
const writeData = (key, data) => fs.writeFileSync(files[key], JSON.stringify(data, null, 2));

// Initial Admin User
const users = readData('users');
if (users.length === 0) {
  users.push({
    id: 'admin_1',
    username: 'admin',
    password: 'password123', // In a real app, use bcrypt
    role: 'admin',
    name: 'Main Admin'
  });
  writeData('users', users);
}

module.exports = {
  getUsers: () => readData('users'),
  saveUser: (user) => {
    const data = readData('users');
    data.push(user);
    writeData('users', data);
  },
  getProjects: () => readData('projects'),
  saveProject: (project) => {
    const data = readData('projects');
    data.push(project);
    writeData('projects', data);
  },
  updateProject: (projectId, updates) => {
    let data = readData('projects');
    const index = data.findIndex(p => p.id === projectId);
    if (index !== -1) {
      data[index] = { ...data[index], ...updates };
      writeData('projects', data);
      return data[index];
    }
    return null;
  },
  getUpdates: () => readData('updates'),
  saveUpdate: (update) => {
    const data = readData('updates');
    data.push(update);
    writeData('updates', data);
  },
  getAttendance: () => readData('attendance'),
  saveAttendance: (entry) => {
    const data = readData('attendance');
    data.push(entry);
    writeData('attendance', data);
  }
};
