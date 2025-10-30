const express = require('express')
const router = new express.Router()
const auth = require('../middleware/auth')
const Task = require('../models/task')



router.post('/tasks', auth, async (req,res)=>{

    try{
        // const task = new Task(req.body)
        const task = new Task({
            ...req.body,
            owner:req.user._id
        })
    
       await task.save()

     res.status(201).send(task)
    }catch(error){
         res.status(400).send(error)
    }
   
})

router.get('/tasks', auth , async (req,res)=>{
           const match = {}
            const sort = {}

           if(req.query.completed){
            match.completed = req.query.completed === 'true'
           }
           if(req.query.sortBy){
            const parts = req.query.sortBy.split(':')
            sort[parts[0]] = parts[1]==='desc'? -1 : 1
           }
    try{
    // const task = await Task.find({owner: req.user._id})
     await req.user.populate({
        path : 'userstask',
        match,
        options: {
            limit: parseInt(req.query.limit),
            skip:parseInt(req.query.skip),
            sort
        }
    })
    
     
    res.send(req.user.userstask)
    }catch(error){
        res.status(500).send(error)
    }
})


router.get('/tasks/:id', auth, async (req,res)=>{
           const _id=req.params.id;
        // console.log('hiii')
        // console.log(id)
    try{
    // const id=req.params.id;

    // console.log(req.user._id)
    const task = await Task.findOne({_id, owner: req.user._id})
       console.log(task)

    if(!task){
        return res.status(404).send("no task found")
    }

    res.send(task);
    }catch(error){
        res.status(500).send(error)
    }
})


router.patch('/tasks/:id', auth, async (req,res)=>{

    
    const updates = Object.keys(req.body)
    const allowedupdates = ['task','completed']
    const IsValid = updates.every((goingtoupdate)=>allowedupdates.includes(goingtoupdate))
    if(!IsValid){
      res.status(404).send('error : in valid feild')
    }
    try {
            
        const task = await Task.findOne({_id:req.params.id, owner:req.user._id});
        if (!task){
            res.status(404).send()
        }
       
        updates.forEach((update)=>task[update]=req.body[update])
          await task.save()  
          
        
        // const task = await Task.findByIdAndUpdate(req.params.id,req.body,{
        //     new: true,         
        //         runValidators: true 
        // })
         res.send(task)
        
    }catch(e){
        res.status(500).send(e)
    }
})


router.delete('/tasks/:id', auth, async (req,res)=>{
    try{
        // const deletedtask = await Task.findByIdAndDelete(req.params.id)
      
        const deletedtask = await Task.findOneAndDelete({_id:req.params.id, owner:req.user._id})

        if(!deletedtask){
            return res.status(404).send('error')
        }
        
        res.send('deleted')
    }catch(e){

        
        res.status(500).send(e)
    }
})

module.exports = router