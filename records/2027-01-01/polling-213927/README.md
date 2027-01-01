# 작업 상태 폴링 (다시 풀기) 리뷰

9번 만에 통과 · 14:25 / 25:00 · [그날의 정리](../../../2027/01/2027-01-01.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-fail.tsx) | 6:31 | 실패 | 다시 시도하면 바로 호출하고 폴링을 이어 간다<br>중지하면 응답이 와도 다음 호출을 예약하지 않는다 |
| [2차](2-fail.tsx) | 8:21 | 실패 | 중지하면 응답이 와도 다음 호출을 예약하지 않는다 |
| [3차](3-fail.tsx) | 8:44 | 실패 | 중지하면 응답이 와도 다음 호출을 예약하지 않는다 |
| [4차](4-fail.tsx) | 8:59 | 실패 | 중지하면 응답이 와도 다음 호출을 예약하지 않는다 |
| [5차](5-fail.tsx) | 11:00 | 실패 | 응답을 보여 주고 2초 뒤에 다시 호출한다<br>다시 시도하면 바로 호출하고 폴링을 이어 간다<br>중지하면 응답이 와도 다음 호출을 예약하지 않는다 |
| [6차](6-fail.tsx) | 11:36 | 실패 | 응답을 보여 주고 2초 뒤에 다시 호출한다<br>다시 시도하면 바로 호출하고 폴링을 이어 간다<br>중지하면 응답이 와도 다음 호출을 예약하지 않는다 |
| [7차](7-fail.tsx) | 11:43 | 실패 | 중지하면 응답이 와도 다음 호출을 예약하지 않는다 |
| [8차](8-fail.tsx) | 12:11 | 실패 | 중지하면 응답이 와도 다음 호출을 예약하지 않는다 |
| [9차](9-pass.tsx) | 14:25 | 통과 |  |

## 1차 → 2차: 다시 시도

> [!CAUTION]
> **문제: 한 번 켠 `cancelled.current`가 다시 꺼지지 않는다**
>
> 호출을 시작할 때마다 `true`로 바꿔서, "다시 시도"로 effect가 다시 돌아도 첫 줄에서 바로 끝났다.

```diff
       try {
-          cancelled.current = true
           const result = await fetchStatus()
```

```diff
     setStart(true)
+    cancelled.current = false
   }
```

## 2차 → 4차: 중지 버튼

> [!CAUTION]
> **문제: "중지"를 눌러도 아무 일도 없다**
>
> 버튼에 `onClick`이 없었다. 연결한 뒤에도 같은 검사가 실패한 이유는 아래 9차에서 풀린다.

```diff
-      <button>중지</button>
+      <button onClick={() => setStart(false)}>중지</button>
```

```diff
-    if(cancelled.current) return
+    if(cancelled.current || !start) return
```

## 4차 → 9차: 응답 뒤의 확인

> [!CAUTION]
> **문제: 응답이 온 뒤에 중지됐는지 확인하지 않는다**
>
> 중지를 누른 순간 이미 `await`에서 기다리는 `poll`이 있다. 응답이 오면 이 `poll`이 다음 호출을 예약하므로, 확인은 `await` **뒤**에 있어야 한다. 5~8차는 `await` 앞의 조건을 옮기거나 `cancelled.current`를 켜는 곳만 바꿨다. 8차의 `start`는 `poll`이 만들어질 때의 값(`true`)이라 중지해도 바뀌지 않는다.
>
> `cancelled`를 effect 안의 변수로 옮긴 것도 맞다. 2초마다 돌아서가 아니라, effect가 한 번 돌 때마다 자기 `cancelled`가 따로 필요해서다. ref는 하나를 같이 써서, "다시 시도"할 때 직접 꺼 줘야 했다.

```diff
-    if(cancelled.current || !start) return
+    if(!start) return
+    let cancelled = false
     let timer;
     async function poll () {
       try {
-          if(!start) return;
           const result = await fetchStatus()
           setStatus(result)
+          if(cancelled) return;
```

```diff
     return () => {
-      cancelled.current = true
+      cancelled = true
       clearTimeout(timer)
```

```diff
     setStart(true)
-    cancelled.current = false
   }
```

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!CAUTION]
> **문제: 중지한 뒤에도 오류가 뜬다**
>
> [첫 번째 풀이](../polling-204536/README.md)와 같은 문제다. `catch`에서도 `cancelled`를 확인해야 한다.

```diff
       catch {
+         if(cancelled) return;
          setError(true)
          setStart(false)
```

> [!WARNING]
> **비효율: 중지한 뒤에 온 응답이 화면을 바꾼다**
>
> 확인이 `setStatus` 뒤에 있어서, 중지를 눌러도 상태 글자가 한 번 더 바뀔 수 있다. 요구사항은 다음 호출만 막으라고 하지만, 확인을 `await` 바로 뒤에 두면 둘 다 막는다.

```diff
           const result = await fetchStatus()
-          setStatus(result)
           if(cancelled) return;
+          setStatus(result)
```
