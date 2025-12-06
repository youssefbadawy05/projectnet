const sqlite = require('sqlite3');
const db = new sqlite.Database('giftay.db');

const createUserTable = `CREATE TABLE IF NOT EXISTS USER (
  ID INTEGER PRIMARY KEY AUTOINCREMENT,
  EMAIL TEXT UNIQUE NOT NULL,
  ROLE TEXT NOT NULL,
  PASSWORD TEXT NOT NULL
)`;

const createCatalogTable = `CREATE TABLE IF NOT EXISTS CATALOG (
  GIFT_ID TEXT PRIMARY KEY,
  NAME TEXT NOT NULL,
  PRICE INTEGER NOT NULL,
  IMAGE TEXT,
  DESCRIPTION TEXT,
  CATEGORY TEXT
)`;

module.exports = {
  db,
  createUserTable,
  createCatalogTable,
};