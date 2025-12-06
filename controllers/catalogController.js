const { db } = require('../db');

const listCatalog = (req, res) => {
  const q = `SELECT GIFT_ID as gift_id, NAME as name, PRICE as price, IMAGE as image, DESCRIPTION as description, CATEGORY as category FROM CATALOG`;
  db.all(q, [], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }
    return res.status(200).json({ gifts: rows });
  });
};

const getCatalogById = (req, res) => {
  const id = req.params.id;
  const q = `SELECT GIFT_ID as gift_id, NAME as name, PRICE as price, IMAGE as image, DESCRIPTION as description, CATEGORY as category FROM CATALOG WHERE GIFT_ID = ?`;
  db.get(q, [id], (err, row) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }
    if (!row) return res.status(404).json({ message: 'Not found' });
    return res.status(200).json({ gift: row });
  });
};

const searchCatalog = (req, res) => {
  const qparam = req.query.q;
  if (!qparam) return res.status(400).json({ message: 'query param q required' });
  const term = `%${qparam}%`;
  const q = `SELECT GIFT_ID as gift_id, NAME as name, PRICE as price, IMAGE as image, DESCRIPTION as description, CATEGORY as category FROM CATALOG WHERE NAME LIKE ? OR DESCRIPTION LIKE ?`;
  db.all(q, [term, term], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }
    return res.status(200).json({ results: rows });
  });
};

const filterCatalog = (req, res) => {
  const category = req.query.category;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;

  let q = `SELECT GIFT_ID as gift_id, NAME as name, PRICE as price, IMAGE as image, DESCRIPTION as description, CATEGORY as category FROM CATALOG WHERE 1=1`;
  const params = [];
  if (category) {
    q += ` AND CATEGORY = ?`;
    params.push(category);
  }
  if (maxPrice !== null && !Number.isNaN(maxPrice)) {
    q += ` AND PRICE <= ?`;
    params.push(maxPrice);
  }
  db.all(q, params, (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }
    return res.status(200).json({ results: rows });
  });
};

module.exports = { listCatalog, getCatalogById, searchCatalog, filterCatalog };
