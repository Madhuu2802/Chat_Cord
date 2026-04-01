const { register, login, setAvatar, getAllData } = require("../controllers/usersController");

const router=require("express").Router();
router.post('/register',register)
router.post('/login',login);
router.post('/setAvatar/:id',setAvatar);
router.get('/allusers/:id',getAllData);
module.exports=router;