import fs from "fs/promises";
import { USERS_PATH } from "../server.js";

async function fileExists(filePath) {
  try {
    await fs.access(filePath, fs.constants.F_OK);
    return true;
  } catch (error) {
    return false;
  }
}

export const readItems = async (path) => {
  if (!(await fileExists(path))) {
    return [];
  }
  try {
    const data = await fs.readFile(path, "utf8");
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

export const writeItems = async (items, path) => {
  await fs.writeFile(path, JSON.stringify(items, null, 2), "utf8");
};

export async function validateUser(username, password) {
  const users = await readItems(USERS_PATH);
  const user = users.find(u => u.username === username && u.password === password);
  return user || null;
}
