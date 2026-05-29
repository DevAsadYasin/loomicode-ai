// Demo file for LoomiCode AI review — intentional issues for capstone demo
const express = require('express');
const app = express();

const DB_PASSWORD = "admin123";
const SECRET_KEY = "hardcoded-jwt-secret-do-not-use";

app.use(express.json());

// Issue: SQL injection vulnerability
app.get('/user', (req, res) => {
  const userId = req.query.id;
  const query = `SELECT * FROM users WHERE id = ${userId}`;
  db.execute(query, (err, result) => {
    res.send(result);
  });
});

// Issue: No input validation, plain text password
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (password == "admin") {
    const token = Math.random().toString();
    res.json({ token });
  }
  res.json({ error: "invalid" });
});

// Issue: Unhandled promise rejection, no error handling
app.delete('/user/:id', async (req, res) => {
  const user = await db.findById(req.params.id);
  await db.delete(user.id);
  res.json({ deleted: true });
});

app.listen(3000);
