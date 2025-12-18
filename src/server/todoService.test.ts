import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import { TodoService } from './todoService';

const TEST_FILE = 'test_todos.md';

describe('TodoService', () => {
  let service: TodoService;

  beforeEach(() => {
    // Ensure clean state
    if (fs.existsSync(TEST_FILE)) {
      fs.unlinkSync(TEST_FILE);
    }
    service = new TodoService(TEST_FILE);
  });

  afterEach(() => {
    if (fs.existsSync(TEST_FILE)) {
      fs.unlinkSync(TEST_FILE);
    }
  });

  it('should initialize with an empty file', () => {
    expect(fs.existsSync(TEST_FILE)).toBe(true);
    expect(service.getAll()).toEqual([]);
  });

  it('should add a todo', () => {
    const todo = service.add('Buy milk');
    expect(todo.text).toBe('Buy milk');
    expect(todo.completed).toBe(false);
    expect(todo.id).toBeDefined();

    const todos = service.getAll();
    expect(todos).toHaveLength(1);
    expect(todos[0]).toEqual(todo);
  });

  it('should toggle a todo', () => {
    const todo = service.add('Walk dog');
    const toggled = service.toggle(todo.id);
    expect(toggled?.completed).toBe(true);

    const todos = service.getAll();
    expect(todos[0].completed).toBe(true);
  });

  it('should delete a todo', () => {
    const todo = service.add('Sleep');
    const success = service.delete(todo.id);
    expect(success).toBe(true);
    expect(service.getAll()).toHaveLength(0);
  });

  it('should parse existing markdown correctly', () => {
    const id = '1234-5678';
    const content = `- [x] Existing Task <!-- id: ${id} -->`;
    fs.writeFileSync(TEST_FILE, content, 'utf-8');

    const todos = service.getAll();
    expect(todos).toHaveLength(1);
    expect(todos[0].text).toBe('Existing Task');
    expect(todos[0].completed).toBe(true);
    expect(todos[0].id).toBe(id);
  });
});
