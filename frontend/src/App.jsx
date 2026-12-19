import { useEffect, useRef, useState } from 'react';
import { createTodo, deleteTodo, fetchTodos, updateTodo } from './api.js';
import CompletionMeter from './CompletionMeter.jsx';
import TaskCard from './TaskCard.jsx';
import TaskForm from './TaskForm.jsx';
import { prependTodo, removeTodo, replaceTodo } from './todos.js';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | failed
  const [error, setError] = useState('');
  const heading = useRef(null);
  const lastLoad = useRef(0);

  async function load() {
    const current = ++lastLoad.current;
    setStatus('loading');
    setError('');
    try {
      const loaded = await fetchTodos();
      // 늦게 도착한 이전 응답이 최신 목록을 덮어쓰지 않게 한다.
      if (current !== lastLoad.current) return;
      setTodos(loaded);
      setStatus('ready');
    } catch (failure) {
      if (current !== lastLoad.current) return;
      setStatus('failed');
      setError(failure.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(values) {
    const created = await createTodo(values);
    setError('');
    // 목록을 아직 받지 못했다면 새 할 일만 보이지 않도록 전체를 다시 받는다.
    if (status === 'ready') setTodos((prev) => prependTodo(prev, created));
    else load();
  }

  async function handleUpdate(id, changes) {
    const updated = await updateTodo(id, changes);
    setError('');
    setTodos((prev) => replaceTodo(prev, updated));
  }

  async function handleToggle(todo) {
    try {
      await handleUpdate(todo.id, { completed: !todo.completed });
    } catch (failure) {
      setError(failure.message);
    }
  }

  async function handleRemove(id) {
    try {
      await deleteTodo(id);
      setError('');
      setTodos((prev) => removeTodo(prev, id));
      // 삭제한 버튼과 함께 키보드 위치가 사라지지 않도록 제목으로 옮긴다.
      heading.current.focus();
    } catch (failure) {
      setError(failure.message);
    }
  }

  return (
    <main>
      <h1 ref={heading} tabIndex={-1}>My ToDo</h1>

      {todos.length > 0 && <CompletionMeter todos={todos} />}

      <TaskForm submitLabel="추가" onSubmit={handleCreate} />

      {error && (
        <p className="error" role="alert">
          {error}
          {status === 'failed' && (
            <button
              type="button"
              onClick={() => {
                heading.current.focus();
                load();
              }}
            >
              다시 시도
            </button>
          )}
        </p>
      )}

      {status === 'loading' && todos.length === 0 && <p className="empty">할 일을 불러오는 중입니다.</p>}
      {status === 'ready' && todos.length === 0 && (
        <p className="empty">아직 할 일이 없습니다. 위에서 첫 할 일을 추가해 보세요.</p>
      )}

      {todos.length > 0 && (
        <ul className="task-list">
          {todos.map((todo) => (
            <TaskCard
              key={todo.id}
              todo={todo}
              onToggle={() => handleToggle(todo)}
              onUpdate={(values) => handleUpdate(todo.id, values)}
              onRemove={() => handleRemove(todo.id)}
            />
          ))}
        </ul>
      )}
    </main>
  );
}
