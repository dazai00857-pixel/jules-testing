import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

export class TodoService {
  private filePath: string;

  constructor(filePath: string = 'todos.md') {
    this.filePath = path.resolve(process.cwd(), filePath);
    this.ensureFileExists();
  }

  private ensureFileExists() {
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, '', 'utf-8');
    }
  }

  getAll(): Todo[] {
    const content = fs.readFileSync(this.filePath, 'utf-8');
    const lines = content.split('\n').filter(line => line.trim() !== '');
    const todos: Todo[] = [];

    lines.forEach(line => {
      // Parse format: "- [x] Task text <!-- id: uuid -->"
      const match = line.match(/^- \[([ x])\] (.*) <!-- id: (.*) -->$/);
      if (match) {
        todos.push({
          completed: match[1] === 'x',
          text: match[2],
          id: match[3],
        });
      }
    });

    return todos;
  }

  saveAll(todos: Todo[]) {
    const lines = todos.map(todo => {
      const checkbox = todo.completed ? '[x]' : '[ ]';
      return `- ${checkbox} ${todo.text} <!-- id: ${todo.id} -->`;
    });
    fs.writeFileSync(this.filePath, lines.join('\n'), 'utf-8');
  }

  add(text: string): Todo {
    const todos = this.getAll();
    // Sanitize text to remove newlines, as they break the markdown list format
    const sanitizedText = text.replace(/[\r\n]+/g, ' ');
    const newTodo: Todo = {
      id: uuidv4(),
      text: sanitizedText,
      completed: false,
    };
    todos.push(newTodo);
    this.saveAll(todos);
    return newTodo;
  }

  toggle(id: string): Todo | null {
    const todos = this.getAll();
    const todo = todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      this.saveAll(todos);
      return todo;
    }
    return null;
  }

  delete(id: string): boolean {
    let todos = this.getAll();
    const initialLength = todos.length;
    todos = todos.filter(t => t.id !== id);
    if (todos.length !== initialLength) {
      this.saveAll(todos);
      return true;
    }
    return false;
  }
}
