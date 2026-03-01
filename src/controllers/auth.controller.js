const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const emailservice = require("../services/email.service");
const tokenBlackListmodel = require("../models/BlackList.model");

/**
 * - user register controller
 * - post /api/auth/ register
 */
async function userRegisterController(req, res) {
  const { email, password, name, systemUser } = req.body;
  const isExist = await userModel.findOne({
    email: email,
  });
  if (isExist) {
    return res.status(422).json({
      message: "user already exist with email.",
      status: "failed",
    });
  }
  const user = await userModel.create({
    email,
    password,
    name,
    systemUser
  })

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "3d"
  })

  res.cookie("token", token)

  res.status(201).json({
    user: {
      _id: user._id,
      email: user.email,
      name: user.name,
      // password: user.password
    },
    token
  })
  await emailservice.sendRegistrationEmail(user.email, user.name)
}

// *  - user login controller
// *  - post /api/auth/ login
// **
async function userLoginController(req, res) {
  const { email, password } = req.body;
  const user = await userModel.findOne({ email }).select("+password")

  if (!user) {
    return res.status(401).json({
      message: " email or password is invalid."
    })
  }
  const isvalidpassword = await user.comparePassword(password);
  if (!isvalidpassword) {
    return res.status(401).json({
      message: " email or password is invalid."
    })
  }
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "3d"
  })

  res.cookie("token", token);

  res.status(200).json({
    user: {
      _id: user._id,
      email: user.email,
      name: user.name
    },
    token
  })
}

// *  - user logout controller
// *  - post /api/auth/ logout
// **
async function userLogoutController(req, res) {
  const token = req.cookies.token || req.header.authorization?.split(" ")[1];

  if (!token) {
    return res.status(200).json({
      message: "user logged sucessfully"
    })
  }

  res.cookie("token", "");
  await tokenBlackListmodel.create({
    token: token
  })

  res.clearCookie("token")

  res.status(200).json({
    message: "user logged out sucessfully"
  })
}
module.exports = {
  userRegisterController,
  userLoginController,
  userLogoutController
}