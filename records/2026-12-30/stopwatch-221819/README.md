# 스톱워치 리뷰

1번 만에 통과 · 5:30 / 20:00 · [그날의 정리](../../../2026/12/2026-12-30.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-pass.tsx) | 5:30 | 통과 | |

## 잘한 점

> [!TIP]
> **interval을 `isRun`에 묶인 effect 하나로 관리했다**
>
> 시작을 여러 번 눌러도 `isRun`이 그대로라 interval이 하나만 생긴다. 정지, 리셋, 언마운트는 모두 같은 cleanup이 정리한다.

```tsx
useEffect(() => {
  if(!isRun) return
  const id = setInterval(() => {
    setTime(p => p+0.1)
  },100)
  return () => clearInterval(id)
}, [isRun])
```

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!CAUTION]
> **문제: interval이 늦게 오면 시간이 틀린다**
>
> `setInterval`은 정확히 100ms마다 실행된다는 보장이 없다. interval이 1초마다 오도록 늦춰서 돌려 보니 10초가 지나도 `1.0`이 나왔다. 테스트의 가짜 시계는 늦지 않아서 통과한다.
>
> 시작한 시각을 기억해 두고 `Date.now()`와의 차이를 구한다. 그러면 interval은 화면을 새로 그리는 신호일 뿐이라 늦게 와도 값은 맞다. 다시 시작할 때는 지난 시간만큼 시작 시각을 앞으로 당겨서 이어서 센다.
>
> `time`은 이제 ms다. 100으로 나누고 버리면 0.1초가 몇 번 지났는지가 나오고, 0.1초 10번이 1초라서 다시 10으로 나눈다. 예를 들어 1570ms는 15.7 → 15 → 1.5초가 된다.

```diff
+  const startedAt = useRef(0)
+  const display = (Math.floor(time / 100) / 10).toFixed(1)
   useEffect(() => {
     if(!isRun) return
     const id = setInterval(() => {
-      setTime(p => p+0.1)
+      setTime(Date.now() - startedAt.current)
     },100)
```

```diff
+  const onStart = () => {
+    if(isRun) return
+    startedAt.current = Date.now() - time
+    setIsRun(true)
+  }
   const onRecord = () => {
-    setRaps(p=>[...p,time.toFixed(1)])
+    setRaps(p=>[...p,display])
   }
```

```diff
-      <p data-testid="time">{time.toFixed(1)}</p>
-      <button onClick={() => setIsRun(true)}>시작</button>
+      <p data-testid="time">{display}</p>
+      <button onClick={onStart}>시작</button>
```

> [!CAUTION]
> **문제: 같은 시각에 랩을 두 번 누르면 key가 겹친다**
>
> 0.5초에 두 번 누르면 `key="0.5"`인 `li`가 두 개 생겨 React가 중복 key 경고를 낸다. 랩은 끝에 추가되거나 한꺼번에 지워지기만 하므로 index를 key로 써도 된다.

```diff
-        raps.map(rap => <li key={rap}>{rap}</li>)
+        raps.map((rap, i) => <li key={i}>{rap}</li>)
```

> [!WARNING]
> **비효율: 타입과 실제 값이 다르다**
>
> `toFixed`는 문자열을 돌려주는데 `number[]`로 선언해서 타입 오류가 난다. 채점은 타입을 검사하지 않는다.

```diff
-  const [raps, setRaps] = useState<number[]>([])
+  const [raps, setRaps] = useState<string[]>([])
```
