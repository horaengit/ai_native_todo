import { useEffect, useState } from 'react';
import { loadTodos, saveTodos } from './storage.js';
import TodoForm from './TodoForm.jsx';
import TodoItem from './TodoItem.jsx';
import { addTodo, completionRate, removeTodo, toggleTodo, updateTodo } from './todos.js';

export default function App() {
  const [todos, setTodos] = useState(loadTodos);
  const [saveFailed, setSaveFailed] = useState(false);
  const rate = completionRate(todos);
  const remaining = todos.filter((todo) => !todo.done).length;

  useEffect(() => {
    setSaveFailed(!saveTodos(todos));
  }, [todos]);

  return (
    <main>
      <header>
        <h1>할 일</h1>
        {todos.length > 0 && <p>{remaining}개 남음 · 완료율 {rate}%</p>}
      </header>

      {todos.length > 0 && (
        <progress className="completion" value={rate} max="100" aria-label="완료율" />
      )}

      <TodoForm submitLabel="추가" onSubmit={(values) => setTodos((prev) => addTodo(prev, values))} />

      {saveFailed && (
        <p className="error" role="alert">
          브라우저에 저장하지 못했습니다. 새로고침하면 변경한 내용이 사라질 수 있습니다.
        </p>
      )}

      {todos.length === 0 ? (
        <p className="empty">아직 할 일이 없습니다. 위에서 첫 할 일을 추가해 보세요.</p>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={() => setTodos((prev) => toggleTodo(prev, todo.id))}
              onUpdate={(values) => setTodos((prev) => updateTodo(prev, todo.id, values))}
              onRemove={() => setTodos((prev) => removeTodo(prev, todo.id))}
            />
          ))}
        </ul>
      )}
    </main>
  );
}
