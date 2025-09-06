const express = require("express");
const { body, validationResult } = require("express-validator");
const router = express.Router();
const adminController = require("../controllers/admin");

router.get("/", adminController.getSignPage);
router.get("/login", adminController.getLoginPage);
router.post("/loginPost", adminController.PostLogin);

router.post(
  "/signPost",
  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Username is required")
      .isLength({ min: 3 })
      .withMessage("Username must be at least 3 characters."),
    body("email").isEmail().withMessage("Please enter a valid email address."),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters."),
  ],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorObj = {};
      errors.array().forEach((error) => {
        errorObj[error.path] = error.msg;
      });
      return res.render("sign", {
        errors: errorObj, // Now an object keyed by field name
        pageTitle: "registration",
        errorMessage: null,
        oldInput: req.body, // Optional: re-fill the form
      });
    }
    adminController.PostSign(req, res, next);
  }
);

module.exports = router;
