import { useEffect, useRef, useState } from 'react';
import CompletionMeter from './CompletionMeter.jsx';
import { loadTodos, saveTodos } from './storage.js';
import TaskCard from './TaskCard.jsx';
import TaskForm from './TaskForm.jsx';
import { addTodo, removeTodo, toggleTodo, updateTodo } from './todos.js';

export default function App() {
  const [todos, setTodos] = useState(loadTodos);
  const [saveFailed, setSaveFailed] = useState(false);
  const heading = useRef(null);

  useEffect(() => {
    setSaveFailed(!saveTodos(todos));
  }, [todos]);

  function handleRemove(id) {
    setTodos((prev) => removeTodo(prev, id));
    // 삭제한 버튼과 함께 키보드 위치가 사라지지 않도록 제목으로 옮긴다.
    heading.current.focus();
  }

  return (
    <main>
      <h1 ref={heading} tabIndex={-1}>My ToDo</h1>

      {todos.length > 0 && <CompletionMeter todos={todos} />}

      <TaskForm submitLabel="추가" onSubmit={(values) => setTodos((prev) => addTodo(prev, values))} />

      {saveFailed && (
        <p className="error" role="alert">
          브라우저에 저장하지 못했습니다. 새로고침하면 변경한 내용이 사라질 수 있습니다.
        </p>
      )}

      {todos.length === 0 ? (
        <p className="empty">아직 할 일이 없습니다. 위에서 첫 할 일을 추가해 보세요.</p>
      ) : (
        <ul className="task-list">
          {todos.map((todo) => (
            <TaskCard
              key={todo.id}
              todo={todo}
              onToggle={() => setTodos((prev) => toggleTodo(prev, todo.id))}
              onUpdate={(values) => setTodos((prev) => updateTodo(prev, todo.id, values))}
              onRemove={() => handleRemove(todo.id)}
            />
          ))}
        </ul>
      )}
    </main>
  );
}
