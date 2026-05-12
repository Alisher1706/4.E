const {Router} = require("express")
const { getAllTodo, getOneTodo, addNewTodo, updateTodoList, deleteTodo } = require("../controller/todolist.controller")
const authorization = require("../middleware/authorization")

const todolistRouter = Router()


todolistRouter.get("/get_all_todo", getAllTodo )
todolistRouter.get("/get_one_todo", getOneTodo)
todolistRouter.post("/add_new_todo", authorization, addNewTodo)
todolistRouter.put("/update_todo/:id",authorization,  updateTodoList)
todolistRouter.delete("/delete_todo/:id", authorization, deleteTodo )

module.exports = todolistRouter