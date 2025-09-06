const User = require("../models/user");
const bcrypt = require("bcryptjs");

exports.getSignPage = (req, res, next) => {
  res.render("sign", {
    pageTitle: "Registration Page",
    errorMessage: null,
    oldInput: {},
    errors: [],
    csrfToken: req.csrfToken(),
  });
};
exports.getLoginPage = (req, res, next) => {
  res.render("login", {
    pageTitle: "Login Page",
    errorMessage: null,
    oldInput: null,
    csrfToken: req.csrfToken(),
  });
};

exports.PostSign = (req, res, next) => {
  const { name, email, password, cnf_password } = req.body;
  if (password !== cnf_password) {
    return res.render("sign", {
      pageTitle: "Registration Page",
      errorMessage: "Password do not match",
      oldInput: { name, email },
      errors: [],
      csrfToken: req.csrfToken(),
    });
  }

  User.findOne({ email: email })
    .then((existingUser) => {
      if (existingUser) {
        return res.render("sign", {
          pageTitle: "Registration Page",
          errorMessage: "Email already exists",
          oldInput: { name, email },
          errors: [],
          csrfToken: req.csrfToken(),
        });
      }
      // ---if user is not found---
      return bcrypt.hash(password, 12);
    })
    .then((hashedPassword) => {
      if (!hashedPassword) return;
      const user = new User({
        name,
        email,
        password: hashedPassword,
        role: "user",
      });

      return user.save();
    })
    .then((result) => {
      if (!result) return;
      res.redirect("/login");
    })
    .catch((err) => {
      console.error(err);
      res.render("sign", {
        pageTitle: "Registration Page",
        errorMessage: "Something went wrong.",
        oldInput: { name, email },
        errors: [],
        csrfToken: req.csrfToken(),
      });
    });
};

exports.PostLogin = async (req, res, nest) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email: email });
    if (!user) {
      return res.render("login", {
        pageTitle: "login page",
        errorMessage: "Email not found!",
        oldInput: { email },
        csrfToken: req.csrfToken(),
      });
    }

    const checkPassword = await bcrypt.compare(password, user.password);
    if (!checkPassword) {
      return res.render("login", {
        pageTitle: "login page",
        errorMessage: "Incorrect password",
        oldInput: { email },
        csrfToken: req.csrfToken(),
      });
    }
    req.session.userId = user._id.toString();
    req.session.role = user.role;
    req.session.save((err) => {
      if (err) {
        console.error(err);
      }
      if (user.role === "user") {
        res.redirect("/user/dashboard");
      } else if (user.role === "admin") {
        res.redirect("/admin/dashboard");
      }
    });
  } catch (err) {
    res.render("login", {
      pageTitle: "login page",
      errorMessage: "Something went wrong.",
      oldInput: { email },
      csrfToken: req.csrfToken(),
    });
  }
};
