// Import necessary Node.js modules
import fs from "fs/promises";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
// Import the db connection file
import connection from "../config/db.config.js";

// Convert the URL to a directory path to ensure compatibility with ES Modules
const __dirname = dirname(fileURLToPath(import.meta.url));

// Construct the full path to the SQL file containing the database queries
const queryFile = join(__dirname, "sql/enat-blog-queries.sql");

// Asynchronous function to install the database
export const installService = async () => {
  let finalMessage = {};

  console.log("Installing DB directly from the API");

  try {
    // Read SQL file contents
    const fileContent = await fs.readFile(queryFile, "utf-8");
    const lines = fileContent.split("\n");

    let tempLine = "";

    for (const line of lines) {
      // Skip comments & empty lines
      if (line.trim().startsWith("--") || line.trim() === "") continue;

      // Accumulate query
      tempLine += " " + line.trim();

      // If query ends with `;` → execute it
      if (line.trim().endsWith(";")) {
        let query = tempLine.trim();

        // Reset accumulator for next query
        tempLine = "";

        if (!query) continue;

        // Replace INSERT with INSERT IGNORE
        if (query.toUpperCase().startsWith("INSERT")) {
          query = query.replace(/INSERT/i, "INSERT IGNORE");
        }

        try {
          await connection.query(query);
          console.log("Executed:", query.split("(")[0]); // log only the first part
        } catch (err) {
          console.error("Failed query:", query);
          throw err; // rethrow to stop installation
        }
      }
    }

    finalMessage.message = "All tables are created.";
    finalMessage.status = 200;
  } catch (err) {
    console.error("Error during DB setup:", err.message);
    finalMessage.message = "Not all tables are created.";
    finalMessage.status = 500;
  }

  return finalMessage;
};
