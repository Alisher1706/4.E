import { useState, useEffect } from "react";
import { Bounce, ToastContainer, toast } from "react-toastify";

function App() {
  const [todo, setTodo] = useState([]);
  const [user, setUser] = useState([]);
  const [list, setList] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [isLogin, setIsLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isChecked, setIsChecked] = useState({});
  const [editId, setEditId] = useState(null);

  const getTodo = () => {
    fetch("http://localhost:4141/get_all_todo")
      .then((res) => res.json())
      .then((info) => setTodo(info))
      .catch((error) => console.log(error.message));
  };

  const getUser = () => {
    fetch("http://localhost:4141/get_all_user")
      .then((res) => res.json())
      .then((info) => setUser(info))
      .catch((error) => console.log(error.message));
  };

  const addTodo = (event) => {
    event.preventDefault();

    if (editId) {
      fetch(`http://localhost:4141/update_todo/${editId}`, {
        method: "PUT",
        headers: {
          authorization: "Bearer " + localStorage.getItem("token"),
          "Content-type": "application/json",
        },
        body: JSON.stringify({ list: list.split(",").map((t) => t.trim()) }),
      })
        .then((res) => res.json())
        .then((info) => {
          toast.info(info.message);
          getTodo();
          myReset();
        })
        .catch((error) => console.log(error.message));
    } else {
      fetch("http://localhost:4141/add_new_todo", {
        method: "POST",
        headers: {
          authorization: "Bearer " + localStorage.getItem("token"),
          "Content-type": "application/json",
        },
        body: JSON.stringify({ list: list.split(",").map((t) => t.trim()) }),
      })
        .then((res) => res.json())
        .then((info) => {
          toast.success(info.message);
          getTodo();
          myReset();
        })
        .catch((error) => console.log(error.message));
    }
  };

  const deleteTodo = (id) => {
    fetch(`http://localhost:4141/delete_todo/${id}`, {
      method: "DELETE",
      headers: {
        authorization: "Bearer " + localStorage.getItem("token"),
      },
    })
      .then((res) => res.json())
      .then((info) => {
        toast.error(info.message);
        getTodo();
      })
      .catch((error) => console.log(error.message));
  };

  const myRegister = (event) => {
    event.preventDefault();

    fetch("http://localhost:4141/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    })
      .then((res) => res.json())
      .then((info) => {
        toast(info.message);
        getUser();
        setIsRegister(false);
        myReset();
      })
      .catch((error) => console.log(error.message));
  };

  const myLogin = (event) => {
    event.preventDefault();

    fetch("http://localhost:4141/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
      .then((res) => res.json())
      .then((info) => {
        toast(info.message);
        if (info.token) {
          localStorage.setItem("token", info.token);
        }
        setIsLogin(false);
        myReset();
      })
      .catch((error) => console.log(error.message));
  };

  useEffect(() => {
    getTodo();
    getUser();
  }, []);

  const myEdit = (item) => {
    setEditId(item.id);
    setList(item.list.join(","));
  };

  const myReset = () => {
    setEditId(null);
    setList("");
  };

  const editList = async (id) => {
    try {
      const item = todo.find((t) => t.id === id);
      if (!item) return;

      const updatedList = item.list.filter((_, i) => !isChecked[id]?.[i]);

      const res = await fetch(`http://localhost:4141/update_todo/${id}`, {
        method: "PUT",
        headers: {
          authorization: "Bearer " + localStorage.getItem("token"),
          "Content-type": "application/json",
        },
        body: JSON.stringify({ list: updatedList }),
      });

      const data = await res.json();

      toast.info(data.message);

      setTodo((prev) =>
        prev.map((t) => (t.id === id ? { ...t, list: updatedList } : t))
      );

      setIsChecked((prev) => ({ ...prev, [id]: {} }));
    } catch (error) {
      console.log(error.message);
    }
  };

  return (
    <div className="container">
      <ToastContainer position="top-center" autoClose={4000} />

      <nav className="navbar navbar-expand-lg bg-body-tertiary">
        <div className="container-fluid ">
          <a className="navbar-brand" href="#">
            My TodoList
          </a>
          <button
            className="btn btn-outline-success me-2 ms-auto"
            onClick={() => setIsLogin(true)}
          >
            login
          </button>

          <button
            className="btn btn-outline-primary"
            onClick={() => setIsRegister(true)}
          >
            register
          </button>
        </div>
      </nav>

      {/* LOGIN MODAL */}
      <div
        className={`modal fade ${isLogin ? "show" : ""}`}
        style={{ display: isLogin ? "block" : "none" }}
      >
        <div className="modal-dialog">
          <div className="modal-content">
            <form onSubmit={myLogin}>
              <div className="modal-header">
                <h5 className="modal-title">Login</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setIsLogin(false)}
                ></button>
              </div>

              <div className="modal-body">
                <input
                  type="email"
                  className="form-control mb-2"
                  placeholder="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <input
                  type="password"
                  className="form-control"
                  placeholder="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div className="modal-footer">
                <button className="btn btn-success" type="submit">
                  Login
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* REGISTER MODAL */}
      <div
        className={`modal fade ${isRegister ? "show" : ""}`}
        style={{ display: isRegister ? "block" : "none" }}
      >
        <div className="modal-dialog">
          <div className="modal-content">
            <form onSubmit={myRegister}>
              <div className="modal-header">
                <h5 className="modal-title">Register</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setIsRegister(false)}
                ></button>
              </div>

              <div className="modal-body">
                <input
                  type="text"
                  className="form-control mb-2"
                  placeholder="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
                <input
                  type="email"
                  className="form-control mb-2"
                  placeholder="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <input
                  type="password"
                  className="form-control"
                  placeholder="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div className="modal-footer">
                <button className="btn btn-primary" type="submit">
                  Register
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <h2 className="mt-5">Add Todo</h2>
      <form className="mt-4 py-4" onSubmit={addTodo}>
        <input
          type="text"
          className="form-control mb-2"
          placeholder="list__"
          value={list}
          onChange={(el) => setList(el.target.value)}
        />
        <button className="btn btn-primary" type="submit">
          {editId ? "update" : "send"}
        </button>
      </form>

      <div className="card-box">
        {todo.map((item) => (
          <div key={item.id} className="todo-card">
            <h4>{"user: " + item.username}</h4>
            <ul>
              {item.list.map((e, i) => {
                const checked = isChecked[item.id]?.[i] || false;

                return (
                  <li key={i}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        setIsChecked((prev) => ({
                          ...prev,
                          [item.id]: {
                            ...prev[item.id],
                            [i]: !checked,
                          },
                        }));
                      }}
                    />

                    <span
                      style={{
                        textDecoration: checked ? "line-through" : "none",
                        opacity: checked ? 0.5 : 1,
                        transition: "all .2s ease",
                      }}
                    >
                      {e}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="card-buttons">
              <button className="btn btn-info " onClick={() => myEdit(item)}>
                edit todo
              </button>

              <button
                className="btn btn-success ms-2 "
                onClick={() => editList(item.id)}
              >
                delete list
              </button>

              <button
                className="btn btn-danger ms-2"
                onClick={() => deleteTodo(item.id)}
              >
                delete todo
              </button>
            </div>
          </div>
        ))}

        <div className="todo-card">
          <h3>Users</h3>
          {user.map((user, index) => (
            <p key={user.id}>
              {index + 1}. {user.username}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
