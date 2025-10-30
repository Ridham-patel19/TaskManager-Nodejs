const validator = require('validator')
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Task = require('./task')

const userSchema  = new mongoose.Schema({
    name:{
            type:String,
            required:true,
            trim:true
        
    },
    email:{
           type:String,
           required:true,
           trim:true,
           unique:true,
        lowercase:true,
           validate:{
            validator(value){
              if(!validator.isEmail(value)){
                throw new Error('email is in valid')
              }
           }
        }
    },
    password:{
      type:String,
      required:true,
      minlength:7,
      trim:true,
      validate:{
        validator(value){
          if(value.toLowerCase().includes('password')){
            throw new Error('password cannot contail"password"')
          }
        }
      }
    },
    age:{
           type:Number,
           default:0,
           validate:{validator(value){
            if(value < 0){
                throw new Error("Age must be positive")
            }
           }
        }
    },
    tokens: [{
      token:{
        type:String,
        required:true
      }
    }],
    avatar:{
      type:Buffer
    }
},{
  timestamps: true
})

userSchema.virtual('userstask',{
  ref:'Task',
  localField: '_id',
  foreignField: 'owner'
})

userSchema.methods.toJSON= function(){
    const user = this 
    const userObject =  user.toObject()
    delete userObject.password
    delete userObject.tokens
    delete userObject.avatar

    return userObject
}
userSchema.methods.generateAuthtoken = async function(){
      const user = this
      const token = jwt.sign({_id: user._id.toString()}, 'thisismynewcourse')
      user.tokens = user.tokens.concat({token})
      await user.save()
       return token
}
userSchema.statics.findbycredential = async (email, password)=>{
     const user = await User.findOne({ email })

     if (!user){
      throw new Error ('Unable to login')
     }

     const isMatch = await bcrypt.compare(password , user.password)
        
     if(!isMatch){
      throw new Error ('Unable to login')

     }
     return user
}

//hash the plain password
userSchema.pre('save',async function (next){
  const user = this 
 if(user.isModified('password')){
  user.password = await bcrypt.hash(user.password, 8)
 }
  next()
})


userSchema.pre('deleteOne', { document: true, query: false }, async function (next) {
        const user = this 
        await Task.deleteMany({owner: user._id})
        next()
})
const User= mongoose.model('User', userSchema)

module.exports = User 