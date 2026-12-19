import { useId, useState } from 'react';

// 추가와 수정에 함께 쓰는 입력 폼
export default function TaskForm({ initial, submitLabel, onSubmit, onCancel }) {
  const id = useId();
  const [title, setTitle] = useState(initial?.title ?? '');
  const [dueAt, setDueAt] = useState(initial?.dueAt ?? '');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim()) {
      setError('할 일을 입력해 주세요.');
      return;
    }
    onSubmit({ title, dueAt });
    setTitle('');
    setDueAt('');
    setError('');
  }

  return (
    <form
      className="task-form"
      noValidate
      onSubmit={handleSubmit}
      onKeyDown={(event) => {
        // 한글 조합을 취소하는 Esc는 수정 취소로 처리하지 않는다.
        if (event.key === 'Escape' && !event.nativeEvent.isComposing) onCancel?.();
      }}
    >
      <div className="field field-title">
        <label htmlFor={`${id}-title`}>할 일</label>
        <input
          id={`${id}-title`}
          value={title}
          autoFocus={Boolean(initial)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => {
            setTitle(event.target.value);
            setError('');
          }}
        />
      </div>
      <div className="field">
        <label htmlFor={`${id}-due`}>마감 (선택)</label>
        <input
          id={`${id}-due`}
          type="datetime-local"
          value={dueAt}
          onChange={(event) => setDueAt(event.target.value)}
        />
      </div>
      <div className="form-actions">
        <button type="submit" className="primary">{submitLabel}</button>
        {onCancel && <button type="button" onClick={onCancel}>취소</button>}
      </div>
      {error && <p id={`${id}-error`} className="error" role="alert">{error}</p>}
    </form>
  );
}
