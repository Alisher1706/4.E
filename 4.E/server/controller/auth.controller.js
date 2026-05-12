const { v4 } = require("uuid");
const bcrypt = require("bcryptjs");
const { read_file, write_file } = require("../fs/file_manager");
const tokenGenerator = require("../utils/tokengenerator");

const register = async (req, res) => {
  try {
    const data = read_file("user.json");
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({
        message: "username, email and password are required ",
      });
    }
    const foundedEmail = data.find((user) => user.email === email);
    if (foundedEmail) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }
    const foundedUsername = data.find((user) => user.username === username);
    if (foundedUsername) {
      return res.status(409).json({
        message: "Username already exists",
      });
    }
    const hash = await bcrypt.hash(password, 16);
    data.push({
      id: v4(),
      role: "user",
      username,
      email,
      password: hash,
    });
    write_file("user.json", data);
    res.status(200).json({
      message: "registred",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


const login = async (req, res) => {
  try {
    const data = read_file("user.json");
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: "email and password are required",
      });
    }
    const foundedUser = data.find((data) => data.email === email);
    if (!foundedUser) {
      return res.status(404).json({
        message: "user not found",
      });
    }
    const decode = await bcrypt.compare(password, foundedUser.password);
    if (decode) {
      const payload = {
        id: foundedUser.id,
        role: foundedUser.role,
        username: foundedUser.username,
        email: foundedUser.email,
      };
      const token = await tokenGenerator(payload);
      res.status(200).json({
        message: "Succes",
        token,
      });
    } else {
      return res.status(401).json({
        message: "Invalid password",
      });
    }
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  register,
  login,
};
