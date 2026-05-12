const { read_file, write_file } = require("../fs/file_manager");
const { v4 } = require("uuid");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { json } = require("express");


const getAllTodo = async (req, res) => {
  try {
    const data = read_file("todolist.json");
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


const getOneTodo = async (req, res) => {
  try {
    const data = read_file("todolist.json");
    const { id } = req.params;

    const foundedTodo = data.find((todo) => todo.id === id);
    if (!foundedTodo) {
      return res.status(404).json({
        message: "Todo is not found",
      });
    }

    res.status(200).json(foundedTodo);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


function addNewTodo(req, res) {
  try {
    const data = read_file("todolist.json");
    const { list } = req.body;
    const ownerId = req.user.id;
    const username = req.user.username
    if (!list) {
      return res.status(400).json({
        message: "list are required",
      });
    }
    data.push({
      id: v4(),
      owner_id: ownerId,
      username,
      list,
    });
    write_file("todolist.json", data);
    res.status(201).json({
      message: "Added new todolist",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
}


const updateTodoList = async (req, res) => {
  try {
    const data = read_file("todolist.json");
    const { id } = req.params;
    const { list } = req.body;
    const ownerId = req.user.id;

    const foundedTodo = data.find((todo) => todo.id === id);

    if (!foundedTodo) {
      return res.status(404).json({
        message: "todolist not found 🤷‍♂️",
      });
    }

    if (ownerId !== foundedTodo.owner_id) {
      return res.status(403).json({
        message: "You don't own this todo",
      });
    }

    data.forEach((todo) => {
      if (todo.id === id) {
        todo.list = list ? list : todo.list;
      }
    });

    write_file("todolist.json", data);
    res.status(200).json({
      message: "Updated",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


const deleteTodo = async (req, res) => {
  try {
    const data = read_file("todolist.json");
    const { id } = req.params;
    const ownerId = req.user.id;

    const foundedTodo = data.find((t) => t.id === id);
    if (!foundedTodo) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    if (foundedTodo.owner_id !== ownerId) {
      return res.status(403).json({
        message: "you can't do this",
      });
    }

    data.forEach((item, i) => {
      if (item.id === id) {
        data.splice(i, 1);
      }
    });

    write_file("todolist.json", data);
    res.status(200).json({ message: "Todo deleted" });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getAllTodo,
  getOneTodo,
  addNewTodo,
  updateTodoList,
  deleteTodo,
};
