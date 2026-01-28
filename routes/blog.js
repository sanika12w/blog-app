const {Router}=require("express"); 
const Blog=require('../models/blog');
const Comment=require('../models/comment')
const multer=require('multer');
const router= Router();
const path=require('path');
const {requireLogin} = require('../middlewares/authentication');
console.log("__dirname 👉", __dirname);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.resolve('./public/uploads/'));
  },
  filename: function (req, file, cb) {
    const fileName = `${Date.now()}-${file.originalname}`

    cb(null, fileName);
  }
});
const upload = multer({ storage: storage })

router.get('/', async (req, res) => {
  try {
    // Fetch all blogs, sorted newest first
    const allBlogs = await Blog.find({})
      .sort({ createdAt: -1 })
      .populate('createdBy'); // to get author info

    res.render('home', {
      user: req.user,
      blogs: allBlogs
    });
  } catch (err) {
    console.error(err);
    res.render('home', { user: req.user, blogs: [] });
  }
});


router.get('/add-new', (req, res) => {
  if (!req.user) {
    return res.redirect('/user/signin');
  }

  return res.render('addBlog', {
    user: req.user
  });
});

router.get('/:id', async (req, res) => {
  const blog = await Blog.findById(req.params.id).populate('createdBy');
//to fetch comments
const comments=await Comment.find({blogId:req.params.id}).populate('createdBy');

  console.log("BLOG 👉", blog);
  if (!blog) {
    return res.status(404).send('Blog not found');
  }
  console.log('comments',comments);
  //to send on frontend
  return res.render('blog', {
    user: req.user,
    blog,
    comments
  });
});



router.post('/', upload.single('coverImage'), async (req, res) => {
  if (!req.user) {
    return res.redirect('/user/signin');
  }

  const { title, body } = req.body;

  const blog = await Blog.create({
    title,
    body,
    createdBy: req.user._id,
    coverImageUrl: `/uploads/${req.file.filename}`
  });

return res.redirect(`/blog/${blog._id}`);

});


router.post('/comment/:blogId',requireLogin, async (req, res) => {
  if (!req.user) {
    return res.redirect('/user/signin');
  }

  await Comment.create({
    content: req.body.content,
    blogId: req.params.blogId,
    createdBy: req.user._id
  });

  return res.redirect(`/blog/${req.params.blogId}`);
});



module.exports=router; 