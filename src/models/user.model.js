const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { hash } = require("bcryptjs");
const userSchema = mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "email is required for a user"],
      trim: true,
      lowercase: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        "invalid email adress",
      ],
      unique: [true, "email already exist"],
    },
    name: {
      type: String,
      required: [true, "name is reqired for creating an account"],
    },
    password: {
      type: String,
      required: [true, "password is reqired for creating an account"],
      minlength: [6, "password should contain more than 6 letters"],
      select: false,
    },
    systemUser: {
      type: Boolean,
      default: false,
      immutable: true,
      select: false,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  const hash = await bcrypt.hash(this.password, 10);
  this.password = hash;
  return;
});

userSchema.methods.comparePassword = async function (password) {
  console.log(password, this.password)

  return await bcrypt.compare(password, this.password);
};

const userModel = mongoose.model("user", userSchema);

module.exports = userModel;
