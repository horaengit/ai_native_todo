import { completionRate } from './todos.js';

// 칸이 너무 얇아지지 않도록 이 개수를 넘으면 이어진 막대 하나로 보여준다.
const MAX_SEGMENTS = 30;

// 할 일 하나가 칸 하나이며, 칸의 순서는 목록의 순서와 같다.
export default function CompletionMeter({ todos }) {
  const rate = completionRate(todos);
  const doneCount = todos.filter((todo) => todo.completed).length;

  return (
    <div className="completion">
      <p>
        <strong>{rate}%</strong> {todos.length}개 중 {doneCount}개 완료
      </p>
      <div
        className="meter"
        role="progressbar"
        aria-label="완료율"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rate}
      >
        {todos.length <= MAX_SEGMENTS ? (
          todos.map((todo) => <span key={todo.id} className={todo.completed ? 'segment is-done' : 'segment'} />)
        ) : (
          <span className="segment">
            <span className="segment-fill" style={{ width: `${rate}%` }} />
          </span>
        )}
      </div>
    </div>
  );
}
