require('dotenv').config();


const path = require('path');
const express = require('express');
const userRoute = require("./routes/user");
const blogRoute = require("./routes/blog");
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const { checkForAuthenticationCookie } = require('./middlewares/authentication');
const Blog = require('./models/blog');

const app = express();
const PORT =process.env.PORT || 8002;

// middlewares
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(checkForAuthenticationCookie('token'));

// ✅ STATIC FILES (VERY IMPORTANT)
app.use(express.static(path.join(__dirname, 'public')));

// database
mongoose 
.connect(process.env.MONGO_URL)
  .then(() => console.log('mongodb connected'));

// view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// home
app.get('/', async (req, res) => {
  const allBlogs = await Blog.find({});
  res.render('home', {
    user: req.user,
    blogs: allBlogs
  });
});

// routes
app.use("/user", userRoute);
app.use("/blog", blogRoute);

// server
app.listen(PORT, () =>
  console.log(`server started at PORT: ${PORT}`)
);
