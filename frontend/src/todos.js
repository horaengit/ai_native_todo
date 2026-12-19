// 할 일 목록을 다루는 순수 함수 모음. 원본 배열은 변경하지 않는다.
// dueAt은 사용자 현지 시각 기준 "YYYY-MM-DDTHH:mm" 문자열이며, 없으면 빈 문자열이다.

export function addTodo(todos, { title, dueAt = '' }) {
  const trimmed = title.trim();
  if (!trimmed) return todos;
  return [{ id: crypto.randomUUID(), title: trimmed, dueAt, done: false }, ...todos];
}

export function updateTodo(todos, id, { title, dueAt = '' }) {
  const trimmed = title.trim();
  if (!trimmed) return todos;
  return todos.map((todo) => (todo.id === id ? { ...todo, title: trimmed, dueAt } : todo));
}

export function toggleTodo(todos, id) {
  return todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo));
}

// 완료율(0~100 정수). 모두 끝내기 전에 100%로 보이지 않도록 내림한다.
export function completionRate(todos) {
  if (todos.length === 0) return 0;
  return Math.floor((todos.filter((todo) => todo.done).length / todos.length) * 100);
}

export function removeTodo(todos, id) {
  return todos.filter((todo) => todo.id !== id);
}
