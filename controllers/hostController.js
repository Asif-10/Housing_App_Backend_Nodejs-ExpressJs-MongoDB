const Home = require("../models/home")
const fs = require("fs")
const path = require("path");
const rootDir = require("../utils/pathUtil"); 

exports.getAddHome=(req,res,next)=>{
    res.render('host/addHome',{pageTitle:"Add Home to Air BNB",currentPage:'addHome',isLoggedIn:req.isLoggedIn,user:req.session.user})
 }
 exports.getHostHomes= (req,res,next)=>{
  Home.find().then((registeredHomes)=>{
    res.render('host/host-home-list',{registeredHomes,pageTitle:'Homes List',currentPage:"home",isLoggedIn:req.isLoggedIn,user:req.session.user})
  })
}
 // controllers/hostController.js
exports.postAddHome = (req, res, next) => {
  const { houseName, price, location, rating, description } = req.body;

  if (!req.file) {
    console.log("⛔ No file uploaded");
    return res.redirect("/host/add-home");
  }

  const photo = "/uploads/" + req.file.filename;

  const home = new Home({
    houseName,
    price,
    location,
    rating,
    photo, // ✅ this adds it to MongoDB
    description,
  });

  home.save()
    .then((result) => {
      console.log("✅ Home saved:", result);
      res.redirect("/host/host-home-list");
    })
    .catch((err) => {
      console.error("🔥 Error inserting home:", err);
      next(err);
    });
};


exports.getEditHome=(req,res,next)=>{
  const homeId = req.params.homeId;
  const editing = req.query.editing?.toString().toLowerCase() === 'true';

   Home.findById(homeId).then((home)=>{
    if(!home){
      console.log("Home not found for editing");
      return res.redirect("/host/host-home-list")
    } 
    res.render('host/edit-home',{pageTitle:"Edit your home.",currentPage:'host-homes',editing:editing,home:home,isLoggedIn:req.isLoggedIn,user:req.session.user})
   }) 
   
}



exports.postEditHome = async (req, res, next) => {
  const { houseName, price, location, rating, description, id } = req.body;

  try {
    const home = await Home.findById(id);

    if (!home) {
      console.log("Home not found.");
      return res.redirect("/host/host-home-list");
    }

    home.houseName = houseName;
    home.price = price;
    home.location = location;
    home.rating = rating;
    home.description = description;

    if (req.file) {
      // Resolve full path for deletion
      const oldImagePath = path.join(rootDir, home.photo);

      fs.unlink(oldImagePath, (err) => {
        if (err) {
          console.log("Error while deleting old file:", err);
        } else {
          console.log("Old image deleted:", oldImagePath);
        }
      });

      // Set new image path
      home.photo = "/uploads/" + req.file.filename;
      console.log("📷 New file uploaded:", req.file.filename);
    }

    await home.save();
    console.log("✅ Home updated!");
    return res.redirect("/host/host-home-list");

  } catch (err) {
    console.error("🔥 Error while updating home:", err);
    return next(err);
  }
};



exports.postDeleteHome = (req, res) => {
  const homeId = req.params.homeId;
  console.log("Came to delete", homeId);

  Home.findByIdAndDelete(homeId).then(()=>{
    res.redirect('/host/host-home-list'); // ✅ fixed

  }).catch((error)=>{
    console.log(error);
    
  })
};


