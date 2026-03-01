const { request } = require("../app");
const accountModel = require("../models/account.model");

async function createaccountcontroller(req, res) {
  const user = req.user;

  const account = await accountModel.create({
    user: user._id,
  });
  res.status(201).json({
    account
  });
}

async function getUseraccountcontroller(req, res) {
  const account = await accountModel.find({ user: req.user._id });

  res.status(200).json({
    account,
  });
}

async function getaccountbalancecontroller(req, res) {
  const { accountId } = req.params;

  const account = await accountModel.findOne({
    _id: accountId,
    user: req.user._id
  })
  if (!account) {
    res.status(404).json({
      message: "account not found",
    })
  }

  const balance = await account.getBalance();

  res.status(200).json({
    accountId: account._id,
    balance: balance
  })
}
module.exports = {
  createaccountcontroller,
  getUseraccountcontroller,
  getaccountbalancecontroller
}