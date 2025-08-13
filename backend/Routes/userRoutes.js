const express = require("express");
const router = express.Router();
const {getData} = require("../Controllers/userController")



router.route("/getData/:postal").get(getData);

module.exports = router;
