const express = require("express");
const router = express.Router();
const userController = require("../controllers/user");

router.get("/dashboard", userController.getDashboardPage);
router.post("/formPost", userController.formPost);
router.get("/blogList", userController.blogList);
router.post("/delete", userController.blogDelete);
router.get("/edit/:blog_id", userController.blogEdit);
router.post("/blogUpdate", userController.blogUpdate);

module.exports = router;
