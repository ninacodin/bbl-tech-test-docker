const express = require('express')
const mysql = require('mysql2/promise')

const app = express()
app.use(express.json()); 
const port = 8000

let conn = null
const initMySQL = async () => {
  conn = await mysql.createConnection({
    host: 'db', 
    user: 'root',
    password: 'root',
    database: 'tutorial'
  })
}

app.get('/hello-world', (req, res) => {
  res.send('hello world')
})

app.get('/users', async (req, res) => {
  try {
    const [results] = await conn.query('SELECT * FROM users')
    res.json(results)
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
})

app.get('/users/:id', async (req, res) => {
  try {
    const userId = req.params.id;

    const sql = 'SELECT * FROM users WHERE id = ?';
    const [results] = await conn.query(sql, [userId]);
    if (results.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    } 
    res.json(results);
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
})

app.delete('/users/:id', async (req, res) => {
  try {
    const userId = req.params.id;

    const checkSql = 'SELECT * FROM users WHERE id = ?';
    const [userExists] = await conn.query(checkSql, [userId]);
    if (userExists.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    const deleteSql = 'DELETE FROM users WHERE id = ?';
    await conn.query(deleteSql, [userId]);
    res.json({ message: 'User deleted successfully' });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
})

app.put('/users/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        const data = req.body;

        const checkSql = 'SELECT * FROM users WHERE id = ?';
        const [userExists] = await conn.query(checkSql, [userId]);
      
        const fieldsToUpdate = [];
        const values = [];
        for (const [key, value] of Object.entries(data)) {
          if (value !== undefined) {
            fieldsToUpdate.push(`${key} = ?`);
            values.push(value);
          }
        }
        if (userExists.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        const updateSql = 'UPDATE users SET ' + fieldsToUpdate.join(', ') + ' WHERE id = ?';
        values.push(userId);
        await conn.query(updateSql, values);
        
        res.json({ message: 'User updated successfully' });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

  app.post('/users/register', async (req, res) => {
    try {
      const { name, email } = req.body;
      const sql = 'INSERT INTO users (name, email) VALUES (?, ?)';

      const [result] = await conn.query(sql, [name, email]);
      res.json({ message: 'User registered successfully', id: result.insertId });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.listen(port, async () => {
    await initMySQL()
    console.log(`Server running at http://localhost:${port}/`)
  })

res.json({ message: "Hello from Feature Branch! (Universe B)" });