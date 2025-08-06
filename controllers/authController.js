const { check, validationResult } = require("express-validator");
const User = require("../models/user");
const bcrypt = require("bcryptjs")

exports.getLogin = (req, res) => {
  res.render("auth/login", {
    pageTitle: "Login",
    currentPage: "login",
    isLoggedIn: false,
    errors:[],
    oldInput:{email:""},
    user:{},
  });
};

exports.postLogin = async(req, res) => {
 const {email , password}= req.body
 const user = await User.findOne({email})
 if(!user){
  return res.render("auth/login",{
    pageTitle:"Login",
    currentPage:"login",
    errors:["User doesn't exist"],
    isLoggedIn:false,
    oldInput:{email},
    user:{}
  })
 }
 
 const isMatch = await bcrypt.compare(password, user.password);
 if(!isMatch){
  return res.render("auth/login",{
    pageTitle:"Login",
    currentPage:"login",
    errors:["Invalid Credentials"],
    isLoggedIn:false,
    oldInput:{email},
    user:{},
  })
 }
 
  req.session.isLoggedIn = true;
  req.session.user = user;
  await req.session.save();
  res.redirect("/");
};

exports.postLogout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
};

exports.getSignUp = (req, res) => {
  res.render("auth/signup", {
    pageTitle: "Sign Up",
    currentPage: "signup",
    isLoggedIn: false,
    errors: [],
    user:{},
    oldInput: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      userType: "",
    },
  });
};

exports.postSignUp = [
  check("firstName")
    .trim()
    .isLength({ min: 3 })
    .withMessage("First Name should be at least 3 characters long")
    .matches(/^[A-Za-z\s]+$/)
    .withMessage("First Name should only contain alphabets"),

  check("lastName")
    .matches(/^[A-Za-z\s]*$/)
    .withMessage("Last Name should only contain alphabets"),

  check("email")
    .isEmail()
    .withMessage("Please enter a valid email")
    .normalizeEmail(),

  check("password")
    .isLength({ min: 5 })
    .withMessage("Password should be at least 5 characters long")
    .matches(/[A-Z]/)
    .withMessage("Must contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Must contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Must contain at least one digit")
    .matches(/[!@#$%^&*<_)]/)
    .withMessage("Must contain at least one special character")
    .trim(),

  check("confirmPassword")
    .trim()
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Passwords do not match");
      }
      return true;
    }),

  check("userType")
    .notEmpty()
    .withMessage("Please select a User Type")
    .isIn(["guest", "host"]),

  check("terms")
    .notEmpty()
    .withMessage("You must accept the terms and conditions")
    .custom((value) => {
      if (value !== "on") {
        throw new Error("Please accept the terms and conditions");
      }
      return true;
    }),
  (req, res) => {
    const { firstName, lastName, email, password, userType } = req.body;
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(422).render("auth/signup", {
        pageTitle: "Sign Up",
        currentPage: "signup",
        isLoggedIn: false,
        errors: errors.array().map((err) => err.msg),
        oldInput: { firstName, lastName, email, password, userType },
      });
    }
    
    bcrypt.hash(password,12).then(hashedPassword=>{
      const user = new User({firstName , lastName , email , password:hashedPassword, userType})
    user.save().then(()=>{
      res.redirect("/login")
    }).catch((err)=>{
      res.status(422).render("/signup", {
        pageTitle: "Sign Up",
        currentPage: "signup",
        isLoggedIn: false,
        errors: [err.message],
        oldInput: { firstName, lastName, email, password, userType },
      });
            
    })
    })
    
  },
];
