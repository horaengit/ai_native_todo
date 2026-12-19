import { useState } from 'react';
import TodoForm from './TodoForm.jsx';

const dueFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short' });

export default function TodoItem({ todo, onToggle, onUpdate, onRemove }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <li className="todo-item">
        <TodoForm
          initial={todo}
          submitLabel="저장"
          onSubmit={(values) => {
            onUpdate(values);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li className={todo.done ? 'todo-item done' : 'todo-item'}>
      <label className="todo-label">
        <input type="checkbox" checked={todo.done} onChange={onToggle} />
        <span>
          <span className="todo-title">{todo.title}</span>
          {todo.dueAt && (
            <time dateTime={todo.dueAt}>{dueFormat.format(new Date(todo.dueAt))}까지</time>
          )}
        </span>
      </label>
      <div className="item-actions">
        <button type="button" aria-label={`${todo.title} 수정`} onClick={() => setEditing(true)}>수정</button>
        <button type="button" aria-label={`${todo.title} 삭제`} onClick={onRemove}>삭제</button>
      </div>
    </li>
  );
}
