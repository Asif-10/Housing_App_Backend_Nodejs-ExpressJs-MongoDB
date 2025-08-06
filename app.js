const express = require("express")
const path = require("path")
const hostRouter = require("./routes/hostRouter")
const errorsController = require("./controllers/errors")
const rootDir = require("./utils/pathUtil")
const storeRouter = require("./routes/storeRouter")
const authRouter = require("./routes/authRouter")
const session = require("express-session")
const MongoDBStore = require("connect-mongodb-session")(session)
const multer = require("multer")
const DB_PATH = "mongodb+srv://Asif:root@completecoding.lsfrnkd.mongodb.net/airbnb?retryWrites=true&w=majority&appName=CompleteCoding"
const { default: mongoose } = require("mongoose")



const app = express()

app.set('view engine','ejs')
app.set('views','views')

const randomString=(length)=>{
   const charachters = 
   'abcdefghijklmnopqrstuvwxyz';
   let result ='';
   for (let i = 0; i < length; i++) {
     result += charachters.charAt(Math.floor(Math.random()*charachters.length)) 
   }
   return result
}
const storage = multer.diskStorage({
    destination:(req,file,cb)=>{
        cb(null,"uploads/")
    },
    filename:(req,file,cb)=>{
        cb(null,randomString(10)+'-'+file.originalname)
    }
})
const fileFilter = (req,file,cb)=>{
  if(file.mimetype === 'image/png' || file.mimetype === 'image/jpg' || file.mimetype === 'image/jpeg' ){
    console.log("✅ Accepted file");
    cb(null,true)
  } else{
    console.log("⛔ Rejected file");
    cb(null,false)
  }
}
const multerOptions={
   storage,fileFilter
}
app.use(express.urlencoded({ extended: true }))
app.use(multer(multerOptions).single('photo'))
app.use(express.static(path.join(rootDir,'public')))
app.use("/uploads", express.static(path.join(rootDir, 'uploads')));

const store = new MongoDBStore({
    uri:DB_PATH,
    collection:"sessions"
})

app.use(session({
    secret:"Learning MERN Stack Development",
    resave:false,
    saveUninitialized:true,
    store:store,
}))

app.use((req,res,next)=>{
    req.isLoggedIn = req.session.isLoggedIn
    next();
})	

app.use("/host",(req,res,next)=>{
    if(req.isLoggedIn){
       next()
    } else{
       res.redirect("/login")
    }
})

app.use("/store",(req,res,next)=>{
    if(req.isLoggedIn){
      next() 
    } else{
        res.redirect("/login")
    }
})

app.use(storeRouter);


app.use("/host",hostRouter)

app.use(authRouter)

app.use(errorsController.pageNotFound)

const PORT = 3000



mongoose.connect(DB_PATH).then(()=>{
    console.log("Connected to MongoDB");
    
    app.listen(PORT,()=>{
        console.log(`app is listening at http://localhost:${PORT}`);
    })
}).catch((err)=>{
    console.log("Error while connecting to mongo",err);
    
})