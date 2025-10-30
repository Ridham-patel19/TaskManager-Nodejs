const express = require('express')
const router = new express.Router()
const User = require('../models/user')
const auth = require('../middleware/auth')
const multer = require('multer')
const sharp = require('sharp')




router.post('/users', async (req,res)=>{

  
    try{
        const user = new User(req.body)

      await user.save()
      const token = await user.generateAuthtoken()

      res.status(201).send({user, token})
    }catch(error){
         res.status(500).send(error)
    }
       
})

router.post('/users/login', async (req, res)=>{
    try{
const user = await User.findbycredential(req.body.email,req.body.password)

const token = await user.generateAuthtoken()

 res.send({user, token})
    }catch(e){
res.status(404).send()
    }
})

router.post('/users/logout', auth , async(req,res)=>{
     try{
          req.user.tokens = req.user.tokens.filter((token)=>{
            return token.token!==req.token
          })
          await req.user.save()

          res.send()
     }catch(e){
        res.status(500).send()
     }
})

router.post('/users/logoutall', auth , async (req,res)=>{
    try{
       req.user.tokens = []
 
       await req.user.save()

       res.send()
    }catch(e){
       res.status(500).send()
    }
})
//hre we are apssing auth middle which is goin=ng to run every time wheen ever we run this route
router.get('/users/me', auth,async (req,res)=>{
    res.send(req.user)
})

//so here : then any name means we are telling express that if any one make req for anyrhing after /users dend this
// router.get('/users/:id',async(req,res)=>{

//     try{
        
//         const _id= req.params.id

        
//           const specificuser = await User.findById(_id);

//         if (!specificuser) {
//             return res.status(404).send({ error: 'User not found' });
//         }
//           console.log(specificuser)
//         res.send(specificuser);
        
//     }catch(error){
//         res.status(500).send(error)
//     }
        

// })

router.patch('/users/me', auth,async (req,res)=>{
      const updates=Object.keys(req.body) // this returns an array of keys in object
    

    const allowtoapdate=['name','email','password','age']//its a array of all feilds in user

    

     //here we are chacking that updates value exist in allow update then it will return true 
    const isValidoprarion=updates.every((update)=>{
        return allowtoapdate.includes(update) 
       
    })

    if(!isValidoprarion){
        return res.status(404).send('error : invalide updates')
    }
    try{

        
         updates.forEach((update)=>req.user[update]=req.body[update])
         await req.user.save()

         /* so here we are using middle ware which run before save so 
         some methods bypass this middle ware like this method so we usee = diffrent approach 
         to do that*/
        // const user = await User.findByIdAndUpdate(
        //     req.params.id,         
        //     req.body,              
        //     {
        //         new: true,         
        //         runValidators: true 
        //     }
        // )
       
      
        res.send(req.user)
    }catch(e){
        res.status(500).send('error')
    }
})

router.delete('/users/me', auth, async (req,res)=>{
    
    try{
        

        // console.log(req.params.id)
        // const deleted = await User.findByIdAndDelete(req.user._id)
        // if(!deleted){
        //     return res.status(404).send('error')
        // }

        
       
        await req.user.deleteOne()
         
        res.send('deleted')
        
    }catch(e){
        console.log('error')
        res.status(500).send("error")
    }
})

const upload = multer({
 
  limits:{
    fileSize: 1000000
  },
  fileFilter(req,file,cb){

    if (!file.originalname.match(/\.(jpg|jpeg|png)$/)){
      return cb(new Error('please enter valid file'))
    }

    cb(undefined, true)
    // cb(new Error('File must be pdf '))
    // cb(undefined, true)

  }
})


router.post('/users/me/avatar', auth, upload.single('avatar'), async (req,res)=>{

    console.log(req.file)
        const buffer = await sharp(req.file.buffer).resize({ width:250, height:250}).png().toBuffer()

        req.user.avatar = buffer
        await req.user.save()
    res.send()
},(error, req, res, next)=>{
         res.status(404).send({error:error.message})
})

router.delete('/users/me/avatar',auth,async (req,res)=>{
        req.user.avatar = undefined
        await req.user.save()
        res.send()   
})


router.get('/users/:id/avatar', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)

    if (!user || !user.avatar) {
      throw new Error()
    }

    // Set correct header so browser/Postman knows it's an image
    res.set('Content-Type', 'image/png')
    res.send(user.avatar)
  } catch (e) {
    res.status(404).send()
  }
})





    module.exports = router