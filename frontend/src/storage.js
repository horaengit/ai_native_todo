// 백엔드가 준비될 때까지 쓰는 임시 저장소. API로 바꿀 때 이 파일을 교체한다.
const STORAGE_KEY = 'ai-native-todo.todos';

export function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

// 저장에 성공하면 true, 저장 공간 부족이나 차단으로 실패하면 false를 반환한다.
export function saveTodos(todos) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    return true;
  } catch {
    return false;
  }
}
