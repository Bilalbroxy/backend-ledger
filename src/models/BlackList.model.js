const mongoose = require("mongoose");

const tokenBlackListSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: [true, "token is required to Blacklist"],
      unique: [true, "token is already  Blacklist"],
    },
  },
  {
    timestamps: true,
  },
);

tokenBlackListSchema.index({CreatedAt: 1 }, {
    expireAfterSeconds: 60 * 60 * 24 * 3  // 3 days 
})

const tokenBlackListmodel = mongoose.model("tokenBlackList" ,tokenBlackListSchema)

module.exports = tokenBlackListmodel  