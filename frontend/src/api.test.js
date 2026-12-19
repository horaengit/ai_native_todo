import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { createTodo, deleteTodo, fetchTodos, updateTodo } from './api.js';

const realFetch = globalThis.fetch;
const realZone = process.env.TZ;
const saved = {
  id: 'a',
  title: '제출',
  completed: true,
  due_at: '2026-12-20T06:00:00Z',
  created_at: '2026-12-19T05:00:00Z',
};
let calls;

function respond(status, body) {
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url, method: options.method ?? 'GET', body: options.body && JSON.parse(options.body) });
    return new Response(body === undefined ? null : JSON.stringify(body), { status });
  };
}

beforeEach(() => {
  process.env.TZ = 'Asia/Seoul';
  calls = [];
});

afterEach(() => {
  globalThis.fetch = realFetch;
  if (realZone === undefined) delete process.env.TZ;
  else process.env.TZ = realZone;
});

test('조회한 할 일을 화면 형식과 기기 시간대로 바꾼다', async () => {
  respond(200, [saved, { ...saved, id: 'b', due_at: null }]);
  assert.deepEqual(await fetchTodos(), [
    { id: 'a', title: '제출', completed: true, dueAt: '2026-12-20T15:00' },
    { id: 'b', title: '제출', completed: true, dueAt: '' },
  ]);
});

test('마감 일시를 시간대가 있는 값으로 보낸다', async () => {
  respond(201, saved);
  await createTodo({ title: '제출', dueAt: '2026-12-20T15:00' });
  assert.equal(calls[0].method, 'POST');
  assert.match(calls[0].url, /\/api\/todos$/);
  assert.deepEqual(calls[0].body, { title: '제출', due_at: '2026-12-20T06:00:00.000Z' });
});

test('수정할 때 바뀐 필드만 보내고 빈 마감은 null로 보낸다', async () => {
  respond(200, saved);
  await updateTodo('a', { completed: true });
  await updateTodo('a', { title: '제출', dueAt: '' });
  assert.deepEqual(calls.map((call) => call.body), [{ completed: true }, { title: '제출', due_at: null }]);
  assert.match(calls[0].url, /\/api\/todos\/a$/);
});

test('삭제는 본문이 없는 응답을 처리하고, 이미 없는 할 일도 성공으로 본다', async () => {
  respond(204);
  await deleteTodo('a');
  respond(404, { detail: '할 일을 찾을 수 없습니다.' });
  await deleteTodo('a');
});

test('실패를 사용자용 안내로 바꾼다', async () => {
  globalThis.fetch = async () => {
    throw new TypeError('Failed to fetch');
  };
  await assert.rejects(fetchTodos(), /서버에 연결하지 못했습니다/);
  respond(503, { detail: 'x' });
  await assert.rejects(fetchTodos(), /서버에 연결하지 못했습니다/);
  respond(404, { detail: 'x' });
  await assert.rejects(updateTodo('a', { completed: true }), /이미 삭제된 할 일/);
  respond(422, { detail: [] });
  await assert.rejects(createTodo({ title: 'x', dueAt: '' }), /입력한 내용을 확인/);
});
