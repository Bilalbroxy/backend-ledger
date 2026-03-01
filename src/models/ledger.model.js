const mongoose = require("mongoose")

const ledgerSchema = new mongoose.Schema({
    account:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"account", 
        required: [true, "ledger must be associated with an account"],
        index:true,
        immutable: true
    }, 
    amount:{
        type: Number, 
        required:[true, " Amount is required for creating a ledger entry"],
        immutable: true
    },

    transaction:{
            type: mongoose.Schema.Types.ObjectId, 
            ref:"transaction", 
            required:[true , "ledger must be associated with a transaction"],
            index:true,
            immutable:true
        },
    type:{
        type:String,
        enum:{
            values:["CREDIT", "DEBIT"], 
            message:"Type can be either CREDIT, DEBIT", 
        }, 
        required:[true , "ledger type is required"],
        immutable:true
    },
})

function PreventLedgerModification(){
    throw new Error ("ledger entries are immutable and cannot be modified or delete")
}

ledgerSchema.pre('findOneAndUpdate', PreventLedgerModification)
ledgerSchema.pre('updateOne', PreventLedgerModification)
ledgerSchema.pre('deleteOne', PreventLedgerModification)
ledgerSchema.pre('remove', PreventLedgerModification)
ledgerSchema.pre('deleteMany', PreventLedgerModification)
ledgerSchema.pre('updatemany', PreventLedgerModification)
ledgerSchema.pre("findOneAndDelete", PreventLedgerModification)
ledgerSchema.pre('findOneAndReplace', PreventLedgerModification)

const ledgerModel = mongoose.model('ledger', ledgerSchema);

module.exports = ledgerModel 