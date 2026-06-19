const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign(
    { id }, 
    process.env.JWT_SECRET || 'super_secret_lab_jwt_token_2026_dev', 
    { expiresIn: '30d' }
  );
};

module.exports = generateToken;
