import assert from 'node:assert/strict';
import { test } from 'node:test';
import { completionRate, prependTodo, removeTodo, replaceTodo, validateTitle } from './todos.js';

const sample = () => [
  { id: 'a', title: '보고서', dueAt: '', completed: false },
  { id: 'b', title: '장보기', dueAt: '', completed: false },
];

test('새 할 일을 목록 맨 앞에 추가한다', () => {
  const result = prependTodo(sample(), { id: 'c', title: '운동' });
  assert.deepEqual(result.map((todo) => todo.id), ['c', 'a', 'b']);
});

test('지정한 할 일만 바꾸고 순서를 유지한다', () => {
  const updated = { id: 'a', title: '발표 자료', dueAt: '', completed: true };
  assert.deepEqual(replaceTodo(sample(), updated), [updated, sample()[1]]);
});

test('지정한 할 일만 삭제한다', () => {
  assert.deepEqual(removeTodo(sample(), 'a').map((todo) => todo.id), ['b']);
});

test('제목은 공백을 뺀 1~200자만 허용한다', () => {
  assert.match(validateTitle('   '), /입력해 주세요/);
  assert.equal(validateTitle(` ${'가'.repeat(200)} `), '');
  assert.match(validateTitle('가'.repeat(201)), /201자/);
  assert.equal(validateTitle('👍'.repeat(200)), '');
});

test('완료율을 정수 퍼센트로 계산한다', () => {
  const make = (done, total) => Array.from({ length: total }, (_, i) => ({ completed: i < done }));
  assert.equal(completionRate([]), 0);
  assert.equal(completionRate(make(0, 2)), 0);
  assert.equal(completionRate(make(1, 3)), 33);
  assert.equal(completionRate(make(199, 200)), 99);
  assert.equal(completionRate(make(2, 2)), 100);
});
