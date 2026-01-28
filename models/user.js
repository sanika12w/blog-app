//randomBytes → generates a random string (used as salt)
//createHmac → hashes data using a secret key
const{createHmac, randomBytes}= require('crypto');

//const mongoose = require('mongoose');
//const Schema = mongoose.Schema;
const {Schema,model}=require('mongoose'); 
const { createTokenForUser } = require('../services/authentication');

const userSchema=new Schema({
    fullName:{
        type: String,
        required: true,
    },
    email:{
        type: String,
        required:true,
        unique:true,
    },
    //A random secret per user
    //Used while hashing password
    salt:{
        type: String,
        // required:true,  
    },
     password:{
        type: String,
        required:true,  
    },
    //If user doesn’t upload image this default image is used
    profileImageUrl:{
        type: String,
        default:"/images/default.png"
    },
    role:{
        type: String,
        enum: ["USER", "ADMIN"] , //in dono ke alava koi value as role assign nai hogi
        default:"USER"
    },
},{timestamps:true}
);
//Before saving user to DB, run this function
//Used for:hashing password,validations,data transformation
userSchema.pre('save', function(next){
    const user = this;//this is the current user
    
    //Prevents re-hashing password on every update
//Only hash when password changes
    if(!user.isModified('password'))return next();
//salt is a random string. its like a secret key for every user
    const salt=randomBytes(16).toString('hex');
    const hashedPassword= createHmac('sha256',salt)
    .update(this.password)
    .digest('hex');

    this.salt=salt;
    this.password=hashedPassword;
    //  next();
});


//Static method → called on User mode,Used during signin
userSchema.statics.matchedPasswordAndGenerateToken = async function (email, password) {
 //Finds user by email
const user = await this.findOne({ email });
  //If email doesn’t exist → error
if (!user) throw new Error("User not found");

  const userProvidedHash = createHmac("sha256", user.salt)
    .update(password)
    .digest("hex");
console.log(user);
//Compares DB password with login password, If mismatch → login fails
  if (user.password !== userProvidedHash) {
    throw new Error("Incorrect password");
  }

  const token=createTokenForUser(user);
  return token;
};
const User= model('user', userSchema);
module.exports= User;