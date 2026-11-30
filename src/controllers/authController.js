const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const userModel = require("../models/user");
const { promisify } = require("util");

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters");
  }
  return secret;
};

const createSendToken = (user, statusCode, res) => {
  const token = jwt.sign({ userId: user._id }, getJwtSecret(), {
    expiresIn: "2h",
  });
  res.cookie("jwt", token, {
    secure: true,
    httpOnly: true,
  });
};

exports.signUp = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;
    const newUser = await userModel.create({ fullName, email, password });

    const token = jwt.sign(
      { id: newUser._id },
      getJwtSecret(),
      {
        expiresIn: "1h", // Token expires in 1 hour
        algorithm: "HS256", // Using HMAC SHA256
      }
    );

    res.json({ statusCode: 200, token });
  } catch (error) {
    res.send(error);
  }
};

exports.login = async (req, res) => {
  try {
    const email = req.body.email;
    const password = req.body.password;

    if (!email || !password) {
      return res
        .status(401)
        .json({ statusCode: 401, message: "Email and password are required" });
    }

    const user = await userModel.findOne({ email }).select("+password");
    if (!user) {
      return res
        .status(400)
        .json({ statusCode: 400, message: "user not found" });
    }
    const isCorrectPassword = await bcrypt.compare(password, user.password);
    console.log(isCorrectPassword);

    if (!isCorrectPassword) {
      return res
        .status(401)
        .json({ statusCode: 401, message: "Invalid email or password" });
    }

    const userdata = await userModel.findOne({ email }).select("-password");

    const token = jwt.sign(
      { userId: user._id },
      getJwtSecret(),
      {
        expiresIn: "2hr",
      }
    );
    user.password = undefined;
    res.json({
      userdata,
      token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.protect = async (req, res, next) => {
  let token;
  try {
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (!token) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const decoded = await promisify(jwt.verify)(
      token,
      getJwtSecret()
    );

    const freshUser = await userModel.findById(decoded.userId);

    if (!freshUser) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    req.user = freshUser;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired authentication token" });
  }
};
exports.getAUser = async (req, res) => {
  const id = req.user._id;
  const userS = await userModel.findById(id);
  res.send(userS);
};
