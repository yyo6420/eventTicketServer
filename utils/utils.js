import fs from "fs/promises";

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
