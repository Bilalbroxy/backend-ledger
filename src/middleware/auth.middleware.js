const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const tokenBlackListmodel = require("../models/BlackList.model");

async function authmiddleware(req, res, next) {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "unauthorize access,  token is missing.",
    });
  }

  const isblacklisted = await tokenBlackListmodel.findOne({ token });

  if (isblacklisted) {
    return res.status(401).json({
      message: "Unauthorize access , token is invalid",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await userModel.findById(decoded.userId);
    req.user = user;

    next();

  } catch (err) {
    return res.status(401).json({
      message: "unauthorize access,  token is invalid.",
    });
  }
}

async function authsystemUsermiddleware(req, res, next) {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "unauthorize access,  token is missing.",
    });
  }

  const isblacklisted = await tokenBlackListmodel.findOne({ token });

  if (isblacklisted) {
    return res.status(401).json({
      message: "Unauthorize access , token is invalid",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await userModel.findById(decoded.userId).select("+systemUser");
    if (!user || !user.systemUser) {
      return res.status(403).json({
        message: "Forbidden access,  not a system user.",
      });
    }
    req.user = user
    return next()

  } catch (err) {
    return res.status(401).json({
      message: "unauthorize access,  token is invalid.",
    });
  }
}

module.exports = {
  authmiddleware,
  authsystemUsermiddleware,
};
