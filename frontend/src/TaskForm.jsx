import { useId, useState } from 'react';
import { validateTitle } from './todos.js';

// 추가와 수정에 함께 쓰는 입력 폼. onSubmit이 실패하면 입력한 내용을 그대로 둔다.
export default function TaskForm({ initial, submitLabel, onSubmit, onCancel }) {
  const id = useId();
  const [title, setTitle] = useState(initial?.title ?? '');
  const [dueAt, setDueAt] = useState(initial?.dueAt ?? '');
  const [titleError, setTitleError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    const invalid = validateTitle(title);
    setTitleError(invalid);
    setSubmitError('');
    if (invalid) return;

    setSaving(true);
    try {
      await onSubmit({ title: title.trim(), dueAt });
      setTitle('');
      setDueAt('');
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="task-form"
      noValidate
      aria-busy={saving}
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
          readOnly={saving}
          autoFocus={Boolean(initial)}
          aria-invalid={Boolean(titleError)}
          aria-describedby={titleError ? `${id}-error` : undefined}
          onChange={(event) => {
            setTitle(event.target.value);
            setTitleError('');
          }}
        />
      </div>
      <div className="field">
        <label htmlFor={`${id}-due`}>마감 (선택)</label>
        <input
          id={`${id}-due`}
          type="datetime-local"
          max="9999-12-31T23:59"
          value={dueAt}
          readOnly={saving}
          onChange={(event) => setDueAt(event.target.value)}
        />
      </div>
      <div className="form-actions">
        <button type="submit" className="primary">{submitLabel}</button>
        {onCancel && <button type="button" onClick={onCancel}>취소</button>}
      </div>
      {(titleError || submitError) && (
        <p id={`${id}-error`} className="error" role="alert">{titleError || submitError}</p>
      )}
    </form>
  );
}
