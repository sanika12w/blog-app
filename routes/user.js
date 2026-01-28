const {Router}=require("express");
const User=require('../models/user');
const router= Router();
router.get("/signin", (req,res)=>{
    return res.render("signin");
});

router.get("/signup", (req,res)=>{
    return res.render("signup");
});

// router.post("/signin", async (req, res) => {
//   const { email, password } = req.body;

//   try {
//     const token = await User.matchedPasswordAndGenerateToken(email, password);
//     console.log("token", token);
//     return res.redirect("/");
//   } catch (err) {
//     return res.render("signin", { error: err.message });
//   }
// });
router.get('/:id', async (req, res) => {
  const blog = await Blog.findById(req.params.id);

  if (!blog) {
    return res.status(404).send('Blog not found');
  }

  return res.render('blog', {
    user: req.user,
    blog
  });
});


router.post("/signin", async (req, res) => {
  const { email, password } = req.body;

  try {
    const token = await User.matchedPasswordAndGenerateToken(email, password);

    res.cookie("token", token, { httpOnly: true });
    return res.redirect("/");
  } catch (err) {
    return res.render("signin", { error: "incorrect email or password" });
  }
});


 
router.post("/signup",async (req,res)=>{
    const{fullName,email,password}=req.body;
   await User.create({
    fullName,
    email,
    password
   });
return res.redirect('/');
});

router.get('/logout', (req,res)=> {
  res.clearCookie('token').redirect('/');
})

module.exports=router;