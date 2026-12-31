# 신호등 리뷰

1번 만에 통과 · 4:44 / 10:00 · 정답 열어 봄 · [그날의 정리](../../../2026/12/2026-12-31.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-pass.tsx) | 4:44 | 통과 | |

## 잘한 점

> [!TIP]
> **색마다 `setTimeout`을 새로 걸고 cleanup에서 지웠다**
>
> 색마다 머무는 시간이 달라서 `setInterval` 하나로는 안 된다. `current`가 바뀔 때마다 그 색의 시간으로 타이머를 걸고, cleanup의 `clearTimeout`으로 언마운트 때도 남지 않게 했다.

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!WARNING]
> **비효율: 바뀌지 않는 색 목록이 state에 있다**
>
> `setState`는 한 번도 쓰지 않는다. 바뀌지 않는 값은 컴포넌트 밖 상수로 둔다. 그러면 렌더마다 배열을 만들지 않고, effect가 읽는 값이 state가 아니라서 의존성 배열에 넣을 것도 없다.
>
> 다음 색도 `current === 2`처럼 개수를 박아 두지 않고 길이로 나눈 나머지로 구한다. 색을 하나 더해도 목록만 고치면 된다.

```diff
+const LIGHTS = [
+  {color : "빨강", timer: 3000 },
+  {color : "초록", timer: 2000 },
+  {color : "노랑", timer: 1000 },
+]
+
 export default function App() {
 
-  const [state,setState] = useState([
-    {color : "빨강", timer: 3000 },
-    {color : "초록", timer: 2000 },
-    {color : "노랑", timer: 1000 },
-  ])
-
   const [current, setCurrent] = useState(0)
@@
     const id = setTimeout(() => {
-      let next =  current === 2 ? 0 : current+1
-      setCurrent(next)
-    },state[current].timer)
+      setCurrent((current + 1) % LIGHTS.length)
+    },LIGHTS[current].timer)
@@
-      <div data-testid="light">{state[current].color}</div>
+      <div data-testid="light">{LIGHTS[current].color}</div>
```
