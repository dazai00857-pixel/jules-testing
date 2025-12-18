import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import path from 'path';
import { TodoService } from './todoService';

const app = express();
const PORT = process.env.PORT || 3000;
const todoService = new TodoService();

app.use(cors());
app.use(bodyParser.json());

// API Endpoints
app.get('/api/todos', (req, res) => {
  try {
    const todos = todoService.getAll();
    res.json(todos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
});

app.post('/api/todos', (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }
    const todo = todoService.add(text);
    res.status(201).json(todo);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to add todo' });
  }
});

app.patch('/api/todos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const todo = todoService.toggle(id);
    if (todo) {
      res.json(todo);
    } else {
      res.status(404).json({ error: 'Todo not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update todo' });
  }
});

app.delete('/api/todos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const success = todoService.delete(id);
    if (success) {
      res.status(204).send();
    } else {
      res.status(404).json({ error: 'Todo not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete todo' });
  }
});

// Serve frontend in production
// In production, 'dist/server/index.js' runs, so frontend is in '../' relative to server dir in dist
// actually dist structure:
// dist/
//   index.html
//   assets/
//   server/
//     index.js
// So we need to serve from ../
app.use(express.static(path.join(__dirname, '..')));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
