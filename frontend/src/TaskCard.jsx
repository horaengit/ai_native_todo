import { useEffect, useRef, useState } from 'react';
import TaskForm from './TaskForm.jsx';

const dueFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short' });

export default function TaskCard({ todo, onToggle, onUpdate, onRemove }) {
  const [editing, setEditing] = useState(false);
  const editButton = useRef(null);
  const returnFocus = useRef(false);

  // 수정 폼이 닫히면 키보드 위치를 수정 버튼으로 되돌린다.
  useEffect(() => {
    if (!editing && returnFocus.current) {
      returnFocus.current = false;
      editButton.current?.focus();
    }
  }, [editing]);

  function closeForm() {
    returnFocus.current = true;
    setEditing(false);
  }

  if (editing) {
    return (
      <li className="task-card">
        <TaskForm
          initial={todo}
          submitLabel="저장"
          onSubmit={async (values) => {
            await onUpdate(values);
            closeForm();
          }}
          onCancel={closeForm}
        />
      </li>
    );
  }

  return (
    <li className={todo.completed ? 'task-card is-done' : 'task-card'}>
      <label className="task-label">
        <input type="checkbox" checked={todo.completed} onChange={onToggle} />
        <span className="task-text">
          <span className="task-title">{todo.title}</span>
          {todo.dueAt && (
            <time dateTime={todo.dueAt}>{dueFormat.format(new Date(todo.dueAt))}까지</time>
          )}
        </span>
      </label>
      <div className="task-actions">
        <button ref={editButton} type="button" className="quiet" aria-label={`${todo.title} 수정`} onClick={() => setEditing(true)}>수정</button>
        <button type="button" className="quiet" aria-label={`${todo.title} 삭제`} onClick={onRemove}>삭제</button>
      </div>
    </li>
  );
}
