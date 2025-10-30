const express = require('express')
require('./db/mongoose')
const dotenv = require('dotenv')
dotenv.config()

const User = require('./models/user')
const Task = require('./models/task')
const userRouter = require('./routers/users')
const taskRouter = require('./routers/tasks')

const app = express()

const port = process.env.PORT||3000



const multer = require('multer')
const upload = multer({
  dest: 'images',
  limits:{
    fileSize: 1000000
  },
  fileFilter(req,file,cb){

    if (!file.originalname.match(/\.(jpg|jpej|png)$/)){
      return cb(new Error('please enter valid file'))
    }

    cb(undefined, true)
    // cb(new Error('File must be pdf '))
    // cb(undefined, true)

  }
})

app.post('/upload', upload.single('upload'), (req,res)=>{
     res.send()
},(error, req, res, next)=>{
    res.status(404).send({error:error.message})
})




app.use(express.json())
app.use(userRouter)
app.use(taskRouter)






app.listen((port),()=>{
    console.log('server is on')
})

// const jwt = require('jsonwebtoken')

// const myFun =async ()=>{

//  const token = jwt.sign({_id:'abc123'}, 'thisismynewcourse',{ expiresIn:'7days'})

//  console.log(token)

//  jwt.verify(token, 'thisismynewcourse')
// }
// console.log('hello')
// myFun()

// const pet={
//     name:'hel'
// }

// console.log(JSON.stringify(pet))



// const main = async ()=>{
//     // const task = await Task.findById("6885d99a250833d7222162c9")
//     // await task.populate('owner')
//     // console.log(task.owner)
//     const user = await User.findById("6885e0dee05f932b56771628")
//     await user.populate({ path: 'userstask' })

//     console.log(user.userstask)
    
// }

  //   main()

