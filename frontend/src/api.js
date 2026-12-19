// 백엔드와 통신하는 유일한 모듈. API 형식과 화면 형식의 변환도 여기서만 한다.
// 화면의 dueAt은 기기 시간대 기준 "YYYY-MM-DDTHH:mm" 문자열이며, 없으면 빈 문자열이다.
const env = import.meta.env ?? {};
// 배포하면 화면과 API가 같은 도메인을 쓰므로 주소를 붙이지 않는다.
const BASE_URL = env.VITE_API_BASE_URL ?? (env.DEV ? 'http://127.0.0.1:8000' : '');
const TODOS_URL = `${BASE_URL}/api/todos`;

const CONNECTION_ERROR = '서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.';
const MESSAGES = {
  404: '이미 삭제된 할 일입니다. 새로고침해 목록을 확인해 주세요.',
  422: '저장하지 못했습니다. 입력한 내용을 확인해 주세요.',
};

class ApiError extends Error {
  constructor(status) {
    super(MESSAGES[status] ?? CONNECTION_ERROR);
    this.status = status;
  }
}

async function request(path, method, body) {
  let response;
  try {
    response = await fetch(`${TODOS_URL}${path}`, {
      method,
      ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new ApiError();
  }
  if (!response.ok) throw new ApiError(response.status);
  return response.status === 204 ? null : response.json();
}

function toLocalInput(isoText) {
  const date = new Date(isoText);
  const pad = (number, length = 2) => String(number).padStart(length, '0');
  const day = `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fromApi(todo) {
  return {
    id: todo.id,
    title: todo.title,
    completed: todo.completed,
    dueAt: todo.due_at ? toLocalInput(todo.due_at) : '',
  };
}

function toApi({ dueAt, ...fields }) {
  if (dueAt === undefined) return fields;
  return { ...fields, due_at: dueAt ? new Date(dueAt).toISOString() : null };
}

export async function fetchTodos() {
  return (await request('', 'GET')).map(fromApi);
}

export async function createTodo(values) {
  return fromApi(await request('', 'POST', toApi(values)));
}

export async function updateTodo(id, changes) {
  return fromApi(await request(`/${id}`, 'PATCH', toApi(changes)));
}

export async function deleteTodo(id) {
  try {
    await request(`/${id}`, 'DELETE');
  } catch (error) {
    // 이미 없는 할 일이면 원하던 상태이므로 성공으로 본다.
    if (error.status !== 404) throw error;
  }
}
