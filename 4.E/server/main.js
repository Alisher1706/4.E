require("dotenv").config();
const express = require("express");
const cors = require("cors");
const authRouter = require("./router/auth.routes");
const todolistRouter = require("./router/todolist.routes");

const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 3000;

app.use(authRouter)
app.use(todolistRouter)

app.listen(PORT, () => console.log("Server is runnig at:", PORT));
