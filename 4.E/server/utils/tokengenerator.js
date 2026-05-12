const jwt = require("jsonwebtoken");

const tokenGenerator = async (payload) => {
  try {
    return jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: "1h" });
  } catch (error) {
    throw new Error(error.message);
  }
};

module.exports = tokenGenerator;
