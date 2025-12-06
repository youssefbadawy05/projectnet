const { db } = require('../db.js');

const retrieveAllUsers = (req, res) => {
  const query = `SELECT ID, EMAIL, ROLE FROM USER`;

  db.all(query, (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error retrieving users' });
    }
    return res.status(200).json({
      message: 'Users retrieved successfully',
      data: rows,
    });
  });
};

module.exports = {
  retrieveAllUsers,
};