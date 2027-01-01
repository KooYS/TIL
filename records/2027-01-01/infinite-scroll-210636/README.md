# IntersectionObserver 무한 스크롤 리뷰

7번 만에 통과 · 13:18 / 25:00 · 정답 열어 봄 · [그날의 정리](../../../2027/01/2027-01-01.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-fail.tsx) | 7:03 | 실패 | sentinel 요소를 감시한다<br>sentinel 이 보이면 다음 페이지를 이어 붙인다<br>불러오는 중에는 다시 보여도 중복 요청하지 않는다<br>빈 배열이 오면 멈추고 마지막입니다를 보여 준다 |
| [2차](2-fail.tsx) | 9:42 | 실패 | 나타나면 1페이지를 불러와 보여 준다<br>sentinel 요소를 감시한다<br>sentinel 이 보이면 다음 페이지를 이어 붙인다<br>불러오는 중에는 다시 보여도 중복 요청하지 않는다<br>빈 배열이 오면 멈추고 마지막입니다를 보여 준다 |
| [3차](3-fail.tsx) | 10:06 | 실패 | sentinel 요소를 감시한다<br>sentinel 이 보이면 다음 페이지를 이어 붙인다<br>불러오는 중에는 다시 보여도 중복 요청하지 않는다<br>빈 배열이 오면 멈추고 마지막입니다를 보여 준다 |
| [4차](4-fail.tsx) | 10:55 | 실패 | 불러오는 중에는 다시 보여도 중복 요청하지 않는다<br>빈 배열이 오면 멈추고 마지막입니다를 보여 준다 |
| [5차](5-fail.tsx) | 12:12 | 실패 | 빈 배열이 오면 멈추고 마지막입니다를 보여 준다 |
| [6차](6-fail.tsx) | 12:51 | 실패 | 빈 배열이 오면 멈추고 마지막입니다를 보여 준다 |
| [7차](7-pass.tsx) | 13:18 | 통과 |  |

## 3차 → 4차: 감시 시작

> [!CAUTION]
> **문제: sentinel을 감시하지 않는다**
>
> 조건이 `!sentinel.current`로 뒤집혀서, 요소가 있으면 감시하지 않았다. 변수 이름도 `oberver`와 `observer`로 달랐다. 2차에서는 `load`를 뺐지만 원인이 아니어서 3차에 되돌렸다.

```diff
-    const oberver = new IntersectionObserver(entries => {
+    const observer = new IntersectionObserver(entries => {
```

```diff
-    if(!sentinel.current) observer.observe(sentinel.current)
+    if(sentinel.current) observer.observe(sentinel.current)
 
-    return () => oberver.disconnect()
+    return () => observer.disconnect()
```

## 4차 → 5차: 중복 요청

> [!CAUTION]
> **문제: state로는 중복 요청을 막지 못한다**
>
> effect는 처음 한 번만 돌아서, 그 안의 `next`는 항상 처음 값인 `load = false`를 본다. ref는 읽는 순간의 값을 주므로 막을 수 있다.

```diff
-    if(load || done) return;
+   
 
     async function next() {
+      if(cancelled.current || done) return;
+      cancelled.current = true
       setLoad(true)
```

## 5차 → 7차: 마지막 페이지

> [!CAUTION]
> **문제: 마지막 페이지인지 알아내지 못하고, 알아도 멈추지 못한다**
>
> `lenght` 오타 때문에 `undefined === 0`이라 항상 거짓이었다. 6차에 오타를 고쳤지만 `cancelled.current = true`는 바로 뒤의 `finally`가 `false`로 되돌렸다. "요청 중"과 "끝남"은 다른 상태라서 7차에 `finish`로 나눈 것이 맞다.

```diff
-        if(list.lenght === 0) setDone(true)
+        if(list.length === 0){ 
+          cancelled.current = true
+          setDone(true)
+        }
```

```diff
         if(list.length === 0){ 
-          cancelled.current = true
+          finish.current = true
           setDone(true)
```

## 잘한 점

> [!TIP]
> **요청 중 표시를 `finally`에서 풀었다**
>
> 요청이 실패해도 `cancelled`가 풀려서 다음 스크롤 때 다시 요청할 수 있다.

```diff
+      finally {
+        setLoad(false)
+        cancelled.current = false
+      }
```

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!CAUTION]
> **문제: 실패한 페이지를 건너뛴다**
>
> `++page.current`는 요청하기 전에 번호를 올린다. 2페이지가 실패하면 다음 요청은 3페이지라서 2페이지 항목이 영영 빠진다. 성공한 뒤에 올리면 2페이지를 다시 요청한다.

```diff
-        const list = await loadPage(++page.current)
+        const list = await loadPage(page.current + 1)
+        page.current += 1
```

> [!WARNING]
> **비효율: `done`은 확인해도 항상 `false`다**
>
> `load`와 같은 이유로 `next` 안의 `done`은 처음 값에 멈춰 있다. 실제로 막는 것은 `finish.current`이고, `done`은 화면에 문구를 보여 줄 때만 쓴다.

```diff
-      if(finish.current || cancelled.current || done) return;
+      if(finish.current || cancelled.current) return;
```
