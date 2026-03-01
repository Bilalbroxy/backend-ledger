const express = require ("express")
const authmiddleware = require("../middleware/auth.middleware")
const accountcontroller = require("../controllers/account.controller.js")




const router = express.Router() 
// POST  - api/accounts
// create a new account
// protected routes

router.post("/",authmiddleware.authmiddleware , accountcontroller.createaccountcontroller)

// 
// get all accounts logged in the users  
router.get("/",authmiddleware.authmiddleware , accountcontroller.getUseraccountcontroller)


// get api/accounts/balance/:accountId

router.get("/balance/:accountId", authmiddleware.authmiddleware , accountcontroller.getaccountbalancecontroller)

module.exports = router