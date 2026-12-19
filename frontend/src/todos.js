// 할 일 목록을 다루는 순수 함수 모음. 원본 배열은 변경하지 않는다.

export const MAX_TITLE_LENGTH = 200;

// 제목이 올바르면 빈 문자열, 아니면 사용자에게 보여줄 안내를 반환한다.
export function validateTitle(title) {
  // 서버와 같은 기준이 되도록 이모지도 한 글자로 센다.
  const length = [...title.trim()].length;
  if (length === 0) return '할 일을 입력해 주세요.';
  if (length > MAX_TITLE_LENGTH) {
    return `할 일은 ${MAX_TITLE_LENGTH}자까지 쓸 수 있습니다. 지금은 ${length}자입니다.`;
  }
  return '';
}

export function prependTodo(todos, created) {
  return [created, ...todos];
}

export function replaceTodo(todos, updated) {
  return todos.map((todo) => (todo.id === updated.id ? updated : todo));
}

export function removeTodo(todos, id) {
  return todos.filter((todo) => todo.id !== id);
}

// 완료율(0~100 정수). 모두 끝내기 전에 100%로 보이지 않도록 내림한다.
export function completionRate(todos) {
  if (todos.length === 0) return 0;
  return Math.floor((todos.filter((todo) => todo.completed).length / todos.length) * 100);
}
