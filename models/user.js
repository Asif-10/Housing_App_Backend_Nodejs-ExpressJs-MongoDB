const mongoose = require("mongoose");



const userSchema = mongoose.Schema({
   firstName:{
    required:true,
    type:String
   },
   lastName:{
    required:true,
    type:String
   },
   email:{
    type:String,
    required:true,
   },
   password:{
    type:String,
    required:true
   },
   userType:{
    required:true,
    type:String,
    enum:["guest","host"],
    default:"user"
   },
   favourites:[{
    type:mongoose.Schema.Types.ObjectId,
    ref:'Home'
   }]
})


module.exports= mongoose.model('User',userSchema)
