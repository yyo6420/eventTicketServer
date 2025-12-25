import express from "express";
import { readItems, writeItems } from "./utils/utils.js";

const app = express();
const PORT = process.env.PORT || 3002;
const USERS_PATH = process.env.USERS_PATH || "./data/users.json";
const EVENTS_PATH = process.env.EVENTS_PATH || "./data/events.json";
const RECEIPTS_PATH = process.env.RECEIPTS_PATH || "./data/receipts.json";

app.use(express.json());

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.get("/", (request, response) => {
  response.json({
    masage: "Welcome to Events Management API",
    version: "1.0.0",
  });
});

app.post("/user/register", async (request, response) => {
  try {
    const usersArray = await readItems(USERS_PATH);
    const newUser = {
      username: request.body.username || "",
      password: request.body.password || "",
    };
    if (!newUser.username || !newUser.password) {
      response.status(422).json({
        success: false,
        masage: "you must enter username and passwod",
      });
    } else {
      const isExsists = (user) => user.username === newUser.username;
      if (usersArray.some(isExsists)) {
        response
          .status(409)
          .json({ success: false, data: "This username allredy exsits" });
      } else {
        usersArray.push(newUser);
        await writeItems(usersArray, USERS_PATH);
        response.status(201).json({ msg: "success", data: newUser });
      }
    }
  } catch (error) {
    console.log(error);
    response.status(500).json({ msg: "error" + error.masage, data: null });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost: ${PORT}...`);
});
