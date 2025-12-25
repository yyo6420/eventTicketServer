import express from "express";
import { readItems, validateUser, writeItems } from "./utils/utils.js";

const app = express();
const PORT = process.env.PORT || 3002;
export const USERS_PATH = process.env.USERS_PATH || "./data/users.json";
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

app.post("/users/register", async (request, response) => {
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

app.post("/creator/events", async (request, response) => {
  try {
    const newRequest = {
      eventName: request.body.eventName || "",
      ticketsForSale: request.body.ticketsForSale || "",
      username: request.body.username || "",
      password: request.body.password || "",
    };
    if (
      !newRequest.eventName ||
      !newRequest.ticketsForSale ||
      !newRequest.username ||
      !newRequest.password
    ) {
      response.status(422).json({
        success: false,
        masage:
          "you must enter eventName, ticketsForSale, username and passwod",
      });
    } else {
      if (await validateUser(newRequest.username, newRequest.password)) {
        const eventsArray = await readItems(EVENTS_PATH);

        const newEvent = {
          eventName: newRequest.eventName,
          ticketsAvailable: newRequest.ticketsForSale,
          createdBy: newRequest.username,
        };

        const isExsists = (event) => event.eventName === newEvent.eventName;
        if (eventsArray.some(isExsists)) {
          response
            .status(409)
            .json({ success: false, data: "This event allredy exsits" });
        } else {
          eventsArray.push(newEvent);
          await writeItems(eventsArray, EVENTS_PATH);
          response.status(201).json({ msg: "success", data: newEvent });
        }
      } else {
        response
          .status(404)
          .json({ msg: "error", data: "this user not exists" });
      }
    }
  } catch (error) {
    console.log(error);
    response.status(500).json({ msg: "error" + error.masage, data: null });
  }
});

app.post("/users/tickets/buy", async (request, response) => {
  try {
    const newSale = {
      username: request.body.username || "",
      password: request.body.password || "",
      eventName: request.body.eventName || "",
      quantity: request.body.quantity || "",
    };
    if (
      !newSale.username ||
      !newSale.password ||
      !newSale.eventName ||
      !newSale.quantity
    ) {
      response.status(422).json({
        success: false,
        masage: "you must enter username, password, eventName and quantity",
      });
    } else {
      if (await validateUser(newSale.username, newSale.password)) {
        const receiptsArray = await readItems(RECEIPTS_PATH);
        const eventsArray = await readItems(EVENTS_PATH);
        const isExsists = (event) => event.eventName === newSale.eventName;
        if (eventsArray.some(isExsists)) {
          const event = eventsArray.find(
            (e) => e.eventName === newSale.eventName
          );

          if (event.ticketsAvailable >= newSale.quantity) {
            event.ticketsAvailable -= newSale.quantity;

            const newReceipt = {
              username: newSale.username,
              eventName: newSale.eventName,
              ticketsBought: newSale.quantity,
            };

            receiptsArray.push(newReceipt);
            await writeItems(receiptsArray, RECEIPTS_PATH);
            await writeItems(eventsArray, EVENTS_PATH);
            response.status(201).json({ msg: "success", data: newReceipt });
          }
        } else {
          response
            .status(404)
            .json({ msg: "error", data: "this evet is not exists" });
        }
      } else {
        response
          .status(404)
          .json({ msg: "error", data: "this user is not exists" });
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
