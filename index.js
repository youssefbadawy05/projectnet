const express = require('express');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');

const userRouter = require('./routes/UserRoutes');
const authRouter = require('./routes/AuthRouter');
const { db, createUserTable, createCatalogTable } = require('./db');
const catalogRouter = require('./routes/CatalogRoutes');
const fs = require('fs');

dotenv.config();

const app = express();

db.run(createUserTable, (err) => {
	if (err) {
		console.error('Error creating user table:', err);
	} else {
		console.log('User table is ready.');
	}
});

db.run(createCatalogTable, (err) => {
	if (err) {
		console.error('Error creating catalog table:', err);
	} else {
		console.log('Catalog table is ready.');
	}
});

db.get('SELECT COUNT(1) AS cnt FROM CATALOG', (err, row) => {
	if (err) {
		console.error('Failed to check catalog count:', err);
		return;
	}
	const count = row && row.cnt ? row.cnt : 0;
	if (count === 0) {
		const seed = [
			['g101', 'Red Roses', 300, 'roses.jpg', 'A bouquet of fresh red roses', 'flowers'],
			['g102', 'Box of Chocolates', 150, 'chocolates.jpg', 'Assorted gourmet chocolates', 'sweets'],
			['g103', 'Teddy Bear', 200, 'teddy.jpg', 'Soft plush teddy bear', 'toys'],
			['g104', 'Greeting Card', 50, 'card.jpg', 'Handwritten greeting card', 'cards']
		];
		const stmt = db.prepare('INSERT INTO CATALOG (GIFT_ID, NAME, PRICE, IMAGE, DESCRIPTION, CATEGORY) VALUES (?, ?, ?, ?, ?, ?)');
		seed.forEach(item => stmt.run(item, (ierr) => { if (ierr) console.error('Seed insert error:', ierr); }));
		stmt.finalize(() => console.log('Catalog seeded with sample items.'));
	}
});

app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());

app.use('/api/v1/user', userRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/catalog', catalogRouter);

module.exports = app;