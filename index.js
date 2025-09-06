const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const bodyParser = require("body-parser");
const multer = require("multer");
const csrf = require("csurf");
const session = require("express-session");
const adminRoute = require("./routes/admin");
const userRoute = require("./routes/user");
const isAuth = require("./middleware/isAuth");

const app = express();

app.use(bodyParser.urlencoded({ extended: false }));

const fileStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./uploads/"); // create a folder like uploads
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

app.use(
  session({
    secret: "mysecretekey",
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 86400000 },
  })
);

// allow to all views's pages(make session data available)
app.use((req, res, next) => {
  res.locals.session = req.session;
  next();
});
// ----validate the image-------
const fileFilters = (req, file, cb) => {
  if (
    file.mimetype === "image/png" ||
    file.mimetype === "image/jpg" ||
    file.mimetype === "image/jpeg"
  ) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

app.use(
  multer({ storage: fileStorage, fileFilter: fileFilters }).single("image")
);
app.use(bodyParser.json());
const csrfProtection = csrf();
app.use(csrfProtection);

// -----Template engine----
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// --------route---------
app.use(adminRoute);
app.use("/user", isAuth, userRoute);

// ----------- token validation
app.use((err, req, res, next) => {
  if (err.code === "EBADCSRFTOKEN") {
    return res.status(403).render("csrf-error", {
      pageTitle: "CSRF Error",
      message: "Form tampered with or session expired. Please try again.",
    });
  }
  next(err);
});

// ---------------database connection------
mongoose
  .connect("mongodb://localhost:27017/node-project", {})
  .then(() => {
    app.listen(3000, () => {
      console.log("server is running...");
    });
  })
  .catch((err) => {
    console.log(err);
  });
