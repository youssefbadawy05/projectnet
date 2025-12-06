const express = require('express');
const { listCatalog, getCatalogById, searchCatalog, filterCatalog } = require('../controllers/catalogController');

const router = express.Router();

router.get('/', listCatalog);
router.get('/search', searchCatalog);
router.get('/filter', filterCatalog);
router.get('/:id', getCatalogById);

module.exports = router;
