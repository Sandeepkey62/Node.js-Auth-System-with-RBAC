const Blog = require("../models/blog");
const fs = require("fs");
const path = require("path");

exports.getDashboardPage = (req, res, next) => {
  return res.render("user/dashboard", {
    pageTitle: "Dashboard",
    errorMessage: null,
    csrfToken: req.csrfToken(),
  });
};
exports.formPost = (req, res, next) => {
  const { title, description } = req.body;
  const image_name = req.file;
  const blogSave = new Blog({
    title: title,
    description: description,
    imageUrl: image_name.path,
    userId: req.session.userId,
  });
  blogSave
    .save()
    .then((response) => {
      res.redirect("/user/blogList");
    })
    .catch((err) => {
      return res.render("user/dashboard", {
        pageTitle: "Dashboard",
        errorMessage: "Something went wrong",
        csrfToken: req.csrfToken(),
      });
    });
};

exports.blogList = (req, res, next) => {
  console.log(req.session.userId + "=> session");
  Blog.find({ userId: req.session.userId })
    .select("id title description imageUrl")
    .exec()
    .then((data) => {
      console.log(data);
      return res.render("user/blogList", {
        pageTitle: "blog",
        response: data,
        csrfToken: req.csrfToken(),
      });
    })
    .catch((err) => {
      console.error(err);
    });
};

exports.blogDelete = (req, res, next) => {
  Blog.deleteOne({ _id: req.body.blog_id })
    .then((response) => {
      res.redirect("/user/blogList");
    })
    .catch((err) => {
      console.log(err);
    });
};
exports.blogEdit = (req, res, next) => {
  const blogId = req.params.blog_id;

  Blog.findById(blogId)
    .select("_id title description imageUrl")
    .then((response) => {
      res.render("user/blogEdit", {
        pageTitle: "Blog page edit",
        data: response,
        csrfToken: req.csrfToken(),
      });
    })
    .catch((err) => {
      console.log(err);
    });
};

exports.blogUpdate = (req, res, next) => {
  const { title, description, blog_id } = req.body;
  const newImage = req.file;

  Blog.findById(blog_id)
    .then((blog) => {
      if (!blog) {
        throw new Error("Blog not found");
      }

      blog.title = title;
      blog.description = description;
      // If a new image is uploaded
      if (newImage) {
        // Delete old image from filesystem
        if (blog.imageUrl) {
          const oldImagePath = path.join(__dirname, "..", blog.imageUrl);
          fs.unlink(oldImagePath, (err) => {
            if (err) {
              console.error("Error deleting old image:", err);
            }
          });
        }
        // Save new image path
        blog.imageUrl = newImage.path;
      }

      return blog.save();
    })
    .then(() => {
      res.redirect("/user/blogList");
    })
    .catch((err) => {
      console.error("Error updating blog:", err);
      res.redirect("/user/blogList"); //
      req.flash("error", "Error updating blog:", err);
    });
};
