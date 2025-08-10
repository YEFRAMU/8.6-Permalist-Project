import express from "express";
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

const db = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // Required for Render & Supabase
  },
});

db.connect()
  .then(() => console.log("Connected to DB"))
  .catch((err) => console.error("DB connection error", err));

// Items will be fetched from the database, not hardcoded.

app.get("/", async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM items ORDER BY id");
    const items = result.rows;
    res.render("index.ejs", {
      listTitle: "Today",
      listItems: items,
    });
  } catch (err) {
    console.error("Error fetching items from DB", err);
    res.status(500).send("Database error");
  }
});

app.post("/add", async (req, res) => {
  try {
    const item = req.body.newItem;
    // items.push({ title: item });
    await db.query("INSERT INTO items (title) VALUES ($1)", [item]);
    res.redirect("/");
  } catch (err) {
    console.error("Error inserting item:", err);
    res.status(500).send("Database error");
  }
});

app.post("/edit", async (req, res) => {
  try {
    const updatedItemId = req.body.updatedItemId;
    const updatedItemTitle = req.body.updatedItemTitle;

    await db.query("UPDATE items SET title = $1 WHERE id = $2", [
      updatedItemTitle,
      updatedItemId,
    ]);
    res.redirect("/");
  } catch (err) {
    console.error("Error inserting item:", err);
    res.status(500).send("Database error");
  }
});

app.post("/delete", async (req, res) => {
  try {
    const deleteItemId = req.body.deleteItemId;
    await db.query("DELETE FROM items WHERE id=$1", [deleteItemId]);
    res.redirect("/");
  } catch (err) {
    console.error("Error inserting item:", err);
    res.status(500).send("Database error");
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
