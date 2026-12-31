# 스톱워치 리뷰

3번 만에 통과, 통과 뒤 한 번 더 고침 · 24:02 / 20:00 · [그날의 정리](../../../2026/12/2026-12-31.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-fail.tsx) | 20:09 | 실패 | 시작하면 0.1초 단위로 올라간다<br>정지하면 멈추고 시작하면 이어서 올라간다<br>시작을 여러 번 눌러도 빨라지지 않는다<br>랩을 누르면 그때의 시간을 차례로 기록한다 |
| [2차](2-fail.tsx) | 21:16 | 실패 | 1차와 같음 |
| [3차](3-pass.tsx) | 23:03 | 통과 | |
| [4차](4-pass.tsx) | 24:02 | 통과 | |

## 1차 → 2차: 들여쓰기만 바뀌었다

> [!WARNING]
> **비효율: 동작이 같은 코드로 다시 채점했다**
>
> 바뀐 것은 들여쓰기와 빈 줄뿐이라 결과도 똑같았다. 다시 채점하기 전에 무엇을 바꿨는지 확인한다.

```diff
-    startDtRef.current = new Date().getTime()
-  
+  startDtRef.current = new Date().getTime()
```

## 2차 → 3차: 시계 읽는 방법

> [!CAUTION]
> **문제: `new Date().getTime()`은 채점용 가짜 시계를 따라가지 않는다**
>
> 채점기는 `setTimeout`, `setInterval`, `Date.now()`만 가짜로 바꿔서 시간을 앞으로 돌린다. `new Date()`는 실제 시계를 읽기 때문에, 테스트 안에서는 두 번 읽어도 차이가 거의 0이라 계속 "0.0"이었다. 실제 브라우저에서는 둘이 같은 값을 주지만, 경과 시간은 `Date.now()`로 읽는 게 일반적이고 테스트에서도 제어된다.

```diff
     const id = setInterval(() => {
-      const sec = new Date().getTime() - startDtRef.current
+      const sec = Date.now() - startDtRef.current
       setTime(p=> p + sec)
     }, 100)
@@
-  startDtRef.current = new Date().getTime()
+  startDtRef.current = Date.now()
```

## 3차 → 4차: 시작 시각을 effect로

> [!TIP]
> **통과한 뒤에도 렌더 중에 ref를 쓰던 코드를 effect로 옮겼다**
>
> 3차는 렌더할 때마다 `startDtRef`를 지금 시각으로 덮어썼다. 그래서 틱과 틱 사이에 랩을 눌러 렌더가 한 번 더 일어나면, 그 사이의 시간이 사라진다. 0.15초에 랩을 누르고 0.2초가 되면 3차는 "0.1"을 보여 준다(직접 돌려 확인). 4차는 시작 시각을 effect 안에서만 바꿔서 이 문제가 없다.

```diff
   useEffect(() => {
     if(!isRun) return;
+    startDtRef.current = Date.now()
     const id = setInterval(() => {
-      const sec = Date.now() - startDtRef.current
-      setTime(p=> p + sec)
+      const now = Date.now()
+      const diff =  now - startDtRef.current
+      startDtRef.current = now
+      setTime(p=> p + diff)
     }, 100)
     return () => clearInterval(id)
   }, [isRun])
 
-  startDtRef.current = Date.now()
```

## 잘한 점

> [!TIP]
> **0.1씩 더하지 않고 시계의 차이를 더했다**
>
> 어제는 틱마다 0.1을 더해서 interval이 늦게 오면 시간이 느려졌다. 오늘은 정답을 보지 않고 `Date.now()`의 차이를 더해서, interval이 늦게 와도 늦은 만큼 한 번에 더해진다. `Math.floor(time / 100) / 10`으로 버림을 먼저 하고 `toFixed(1)`을 쓴 이유도 막힌 점에 직접 설명했다.

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!CAUTION]
> **문제: 틱 사이에 정지하면 그만큼 시간이 사라진다**
>
> 정지하면 cleanup이 interval만 지우고, 마지막 틱 뒤에 흐른 시간은 더하지 않는다. 0.15초 돌리고 정지하기를 두 번 하면 0.3초가 아니라 "0.2"가 나온다(직접 돌려 확인). 테스트는 정확히 0.1초 단위로만 누르기 때문에 이 경우를 잡지 못한다.
>
> 정지를 누른 순간 시계를 한 번 더 읽어서 더한다. 돌고 있지 않을 때는 `startDtRef`가 옛날 값이라 바로 돌아간다.

```diff
+  const onStop = () => {
+    if(!isRun) return;
+    const diff = Date.now() - startDtRef.current
+    setTime(p=> p + diff)
+    setIsRun(false)
+  }
@@
-      <button onClick={() => setIsRun(false)}>정지</button>
+      <button onClick={onStop}>정지</button>
```

> [!CAUTION]
> **문제: 랩 목록의 타입이 실제 값과 다르다**
>
> `raps`를 `number[]`로 선언했지만 넣는 값은 문자열 `renderTime`이다. 채점기는 타입 검사를 하지 않아서 통과했지만, `tsc`로 검사하면 오류가 난다.

```diff
-  const [raps, setRaps] = useState<number[]>([])
+  const [raps, setRaps] = useState<string[]>([])
```
