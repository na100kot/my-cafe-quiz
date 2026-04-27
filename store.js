const fs = require('fs');
const path = require('path');
const dbPath = path.join(__dirname, 'db.json');

module.exports = {
    // Читать все записи
    getAll: () => JSON.parse(fs.readFileSync(dbPath, 'utf8')),
    
    // Сохранить все записи
    saveAll: (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2)),

    // Найти по ID
    getById: (id) => {
        const data = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
        return data.find(item => item.id === parseInt(id));
    }
};