const { Router } = require('express') ;
const authMiddleware = require('../middleware/auth.middleware')
const transactioncontroller = require('../controllers/transaction.controller')

const transactionRoutes = Router();


// create transacttion routes


transactionRoutes.post("/", authMiddleware.authmiddleware, transactioncontroller.createTransaction)

// post api/ transaction/system/initial-funds
// Create initial fund transactional from systemUser

transactionRoutes.post("/system/initial-funds",authMiddleware.authsystemUsermiddleware, transactioncontroller.createInitialFundsTransaction )



module.exports = transactionRoutes  