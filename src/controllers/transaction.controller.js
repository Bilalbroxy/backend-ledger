const transactionModel = require("../models/transaction.model")
const ledgerModel = require("../models/ledger.model")
const accountModel = require("../models/account.model")
const emailservice = require("../services/email.service")
const mongoose = require("mongoose")


// create a transaction flow
// in 10 step transaction flow
// 1: validate request
// 2: validate idempotency key
// 3: cheak account status
// 4: derive sender balance from ledger
// 5: create transaction (pending)
// 6: create debit ledger entry
// 7: create credit ledger entry
// 8: mark transaction compled
// 9: commit mongodb session
// 10: send email notification
//

async function createTransaction(req, res) {
  // 1: validate request

  const { fromAccount, toAccount, amount, idempotencyKey } = req.body
  if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
    return res.status(400).json({
      message: "fromAccount, toAccount , amount and idempotencyKey are required",
    });
  }
  const fromuserAccount = await accountModel.findOne({
    _id: fromAccount,
  });
  const touserAccount = await accountModel.findOne({
    _id: toAccount,
  });

  if (!fromuserAccount || !touserAccount) {
    return res.status(400).json({
      message: "invalid fromAccount or toAccount",
    });
  }

  // 2: validate idempotency key

  const isTransactionAlreadyExist = await transactionModel.findOne({
    idempotencyKey: idempotencyKey,
  });

  if (isTransactionAlreadyExist) {
    if (isTransactionAlreadyExist.status === "COMPLETED") {
      return res.status(200).json({
        message: "transaction already processed ",
        transaction: isTransactionAlreadyExist,
      });
    }
    if (isTransactionAlreadyExist.status === "PENDING") {
      return res.status(200).json({
        message: "transaction is still in processing ",
      });
    }
    if (isTransactionAlreadyExist.status === "FAILED") {
      return res.status(500).json({
        message: "transaction is been failed, please retry ",
      });
    }
    if (isTransactionAlreadyExist.status === "REVERSED") {
      return res.status(500).json({
        message: "transaction was reversed, please retry ",
      });
    }
  }
  // 3: cheak account status

  if (fromuserAccount.status !== "ACTIVE" || touserAccount.status !== "ACTIVE") {
    return res.status(400).json({
      message: "both account must be active to process transaction",
    });
  }

  // 4: derive sender balance from ledger

  const balance = await fromuserAccount.getBalance();

  if (balance < amount) {
    return res.status(400).json({
      message: `insufficient balance . current balance is ${balance} . requested amount is ${amount}`,
    });
  }

  let transaction;
  try {

    // 5: create transaction (pending)

    const session = await mongoose.startSession();
    session.startTransaction();

    const [createdTransaction] = await transactionModel.create(
      [{
        fromAccount,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING",
      }],
      { session }
    );
    transaction = createdTransaction;

    const [deebitledgerentry] = await ledgerModel.create(
      [{
        account: fromAccount,
        amount: amount,
        transaction: transaction._id,
        type: "DEBIT",
      }],
      { session },
    );

    await (() => {
      return new Promise((resolve) => setTimeout(resolve, 5 * 1000));
    })();

    const [creditledgerentry] = await ledgerModel.create(
      [{
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        type: "CREDIT",
      }],
      { session },
    );

    await transactionModel.findOneAndUpdate(
      { _id: transaction._id },
      { status: "COMPLETED" },
      { session },
    );

    await session.commitTransaction();
    session.endSession();
  } catch (err) {
    return res.status(400).json({
      message: "transaction is Pending due to some issue. please retry after sometime",
    });
  }
  // 10: send email notification

  await emailservice.sendtransactionEmail(req.user.email, req.user.name, amount, toAccount);

  return res.status(201).json({
    message: "transaction completed sucessfully",
    transaction: transaction
  })
}

async function createInitialFundsTransaction(req, res) {
  const { toAccount, amount, idempotencyKey } = req.body

  if (!toAccount || !amount || !idempotencyKey) {
    return res.status(400).json({
      message: "toAccount, amount and idempotencyKey are required"
    })
  }

  const touserAccount = await accountModel.findOne({
    _id: toAccount,
  });
  if (!touserAccount) {
    return res.status(400).json({
      message: "invalid to Account",
    });
  }

  const fromuserAccount = await accountModel.findOne({
    user: req.user._id,
  });
  if (!fromuserAccount) {
    return res.status(400).json({
      message: "system user account not found",
    });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  const [transaction] = await transactionModel.create([{
    fromAccount: fromuserAccount._id,
    toAccount,
    amount,
    idempotencyKey,
    status: "PENDING"
  }], { session })

  const [DebitLedgerEntry] = await ledgerModel.create(
    [{
      account: fromuserAccount._id,
      amount: amount,
      transaction: transaction._id,
      type: "DEBIT"
    }], { session })

  const [CreditLedgerEntry] = await ledgerModel.create(
    [{
      account: toAccount,
      amount: amount,
      transaction: transaction._id,
      type: "CREDIT"
    }], { session })

  transaction.status = "COMPLETED";
  await transaction.save({ session });

  await session.commitTransaction();
  session.endSession();

  return res.status(201).json({
    message: " Initial Funds transaction completed sucessfully",
    transaction: transaction
  });
}
module.exports = {
  createTransaction,
  createInitialFundsTransaction
};
