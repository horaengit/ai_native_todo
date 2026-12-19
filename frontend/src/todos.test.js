import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addTodo, completionRate, removeTodo, toggleTodo, updateTodo } from './todos.js';

const sample = () => [
  { id: 'a', title: '보고서', dueAt: '', done: false },
  { id: 'b', title: '장보기', dueAt: '', done: false },
];

test('할 일을 목록 맨 앞에 추가하고 제목의 공백을 정리한다', () => {
  const result = addTodo(sample(), { title: '  운동  ', dueAt: '2026-12-20T15:00' });
  assert.equal(result.length, 3);
  assert.equal(result[0].title, '운동');
  assert.equal(result[0].dueAt, '2026-12-20T15:00');
  assert.equal(result[0].done, false);
});

test('제목이 비어 있으면 추가하거나 수정하지 않는다', () => {
  assert.deepEqual(addTodo(sample(), { title: '   ' }), sample());
  assert.deepEqual(updateTodo(sample(), 'a', { title: '' }), sample());
});

test('지정한 할 일만 수정한다', () => {
  const result = updateTodo(sample(), 'a', { title: '발표 자료', dueAt: '' });
  assert.deepEqual(result.map((todo) => todo.title), ['발표 자료', '장보기']);
});

test('완료 처리하고 다시 해제한다', () => {
  const done = toggleTodo(sample(), 'b');
  assert.deepEqual(done.map((todo) => todo.done), [false, true]);
  assert.deepEqual(toggleTodo(done, 'b'), sample());
});

test('완료율을 정수 퍼센트로 계산한다', () => {
  const make = (done, total) => Array.from({ length: total }, (_, i) => ({ done: i < done }));
  assert.equal(completionRate([]), 0);
  assert.equal(completionRate(make(0, 2)), 0);
  assert.equal(completionRate(make(1, 3)), 33);
  assert.equal(completionRate(make(199, 200)), 99);
  assert.equal(completionRate(make(2, 2)), 100);
});

test('지정한 할 일만 삭제한다', () => {
  assert.deepEqual(removeTodo(sample(), 'a').map((todo) => todo.id), ['b']);
});
