import express from "express";
import { readItems, writeItems } from "./utils/utils.js";

const app = express();
const PORT = process.env.PORT || 3002;
const USERS_PATH = process.env.USERS_PATH || "./data/users.json";
const EVENTS_PATH = process.env.EVENTS_PATH || "./data/events.json";
const RECEIPTS_PATH = process.env.RECEIPTS_PATH || "./data/receipts.json";

