const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');

// Ensure data directory exists
function initDB() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const collections = [
    'users.json',
    'properties.json',
    'bookings.json',
    'subflex_members.json',
    'agents.json',
    'agent_sales.json',
    'reviews.json',
    'wallet_transactions.json'
  ];

  collections.forEach(file => {
    const filePath = path.join(DATA_DIR, file);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify([], null, 2));
    }
  });
}

function getCollectionPath(collection) {
  return path.join(DATA_DIR, `${collection}.json`);
}

function readCollection(collection) {
  try {
    const filePath = getCollectionPath(collection);
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

function writeCollection(collection, data) {
  const filePath = getCollectionPath(collection);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function getAll(collection) {
  return readCollection(collection);
}

function getById(collection, id) {
  const items = readCollection(collection);
  return items.find(item => item.id === id);
}

function query(collection, filterFn) {
  const items = readCollection(collection);
  return items.filter(filterFn);
}

function insert(collection, item) {
  const items = readCollection(collection);
  const crypto = require('crypto');
  const newItem = {
    ...item,
    id: item.id || crypto.randomUUID()
  };
  items.push(newItem);
  writeCollection(collection, items);
  return newItem;
}

function update(collection, id, updates) {
  const items = readCollection(collection);
  const index = items.findIndex(item => item.id === id);

  if (index === -1) {
    return null;
  }

  items[index] = { ...items[index], ...updates };
  writeCollection(collection, items);
  return items[index];
}

function deleteItem(collection, id) {
  const items = readCollection(collection);
  const filtered = items.filter(item => item.id !== id);
  writeCollection(collection, filtered);
  return true;
}

module.exports = {
  initDB,
  getAll,
  getById,
  query,
  insert,
  update,
  deleteItem
};
