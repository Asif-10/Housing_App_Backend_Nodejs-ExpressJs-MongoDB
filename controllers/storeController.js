
const Home = require("../models/home")
const User = require("../models/user")


exports.getHomes= (req,res,next)=>{
    Home.find().then((registeredHomes)=>{
      res.render('store/home-list',{registeredHomes,pageTitle:'Homes List',currentPage:"home",isLoggedIn:req.isLoggedIn,user:req.session.user})
    })
 }

 exports.getIndex= (req,res,next)=>{
  Home.find().then((registeredHomes)=>{
    res.render('store/index',{registeredHomes,pageTitle:'Homes List',currentPage:"home", isLoggedIn:req.isLoggedIn,user:req.session.user})
  })
}
  
exports.getBookings = (req,res,next)=>{
   Home.find(registeredHomes => res.render('store/bookings',{registeredHomes,pageTitle:'My Bookings',currentPage:"bookings",isLoggedIn:req.isLoggedIn,user:req.session.user}))
}

exports.getHomeDetails = (req, res) => {
  const homeId = req.params.homeId;

  Home.findById(homeId)
    .then((home) => {
      
      if (!home) {
        console.log("Home not found");
        return res.redirect("/homes");
      }
      res.render("store/home-detail", {
        home: home,
        pageTitle: "Home Details",
        isLoggedIn:req.isLoggedIn,
        user:req.session.user
      });
    })
    .catch(err => {
      console.error("🔥 DB Error in getHomeDetails:", err);
      res.status(500).send("Internal Server Error");
    });
};

// Add these debug versions to your controller

exports.postAddToFavourite =async (req, res) => {
  console.log("🎯 postAddToFavourite called!");
  console.log("📝 Request body:", req.body);
  console.log("🏠 Home ID:", req.body.id);
  
  const homeId = req.body.id;
  const userId= req.session.user._id;
  const user = await User.findById(userId)
  if(!user.favourites.includes(homeId)){
    user.favourites.push(homeId);
    await user.save()  
  }
  
  
  res.redirect("/favourites")
};

exports.getFavouriteList=async(req,res)=>{
 const userId= req.session.user._id
 const user = await User.findById(userId).populate('favourites')
 

res.render("store/favourite-list",{
  favouriteHomes:user.favourites,
  pageTitle:"My Favourites",
  currentPage:"favourites",
  isLoggedIn:req.isLoggedIn,
  user:req.session.user
})
}

exports.postRemoveFromFavourite=async(req,res)=>{
 const homeId = req.params.homeId
 const userId = req.session.user._id
 const user = await User.findById(userId)
 if(user.favourites.includes(homeId)){
  user.favourites = user.favourites.filter(fav=> fav!=homeId);
  await user.save()
 }
  
 res.redirect("/favourites")
 
}