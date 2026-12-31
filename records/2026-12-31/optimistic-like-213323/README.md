# 낙관적 업데이트 좋아요 버튼 리뷰

4번 만에 통과 · 5:09 / 20:00 · 통과 후 정답 열어 봄 · [그날의 정리](../../../2026/12/2026-12-31.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-fail.tsx) | 2:45 | 실패 | 누르면 응답 전에 바로 바뀌고 toggleLike(true) 를 호출한다<br>요청 중에는 버튼이 꺼져 있어 두 번 요청하지 않는다<br>실패하면 되돌리고 오류를 보여 준다<br>좋아요 취소도 낙관적으로 바꾸고 실패하면 되돌린다<br>다시 누르면 오류 문구가 사라진다 |
| [2차](2-fail.tsx) | 3:14 | 실패 | 누르면 응답 전에 바로 바뀌고 toggleLike(true) 를 호출한다<br>실패하면 되돌리고 오류를 보여 준다 |
| [3차](3-fail.tsx) | 3:32 | 실패 | 실패하면 되돌리고 오류를 보여 준다 |
| [4차](4-pass.tsx) | 5:09 | 통과 | |

## 1차 → 3차: 먼저 바꾸기

> [!CAUTION]
> **문제: 응답이 온 뒤에 화면을 바꿨다**
>
> 수와 좋아요 상태를 `then` 안에서 바꿔서, 응답이 올 때까지 화면이 그대로였다. 낙관적 업데이트는 요청을 보내기 전에 먼저 바꾸고, 실패했을 때만 되돌린다.
>
> 2차에서 수를, 3차에서 좋아요 상태를 `then` 밖으로 옮겼다.

```diff
     setIsRun(true)
+    let delta = !liked ? 1 : -1
+    setCount(p => p+delta)
     toggleLike(!liked).then((res) => {
         setIsRun(false)
         setLiked(p => !p)
-        let delta = !liked ? 1 : -1
-        setCount(p => p+delta)
```

```diff
     setCount(p => p+delta)
+    setLiked(p => !p)
     toggleLike(!liked).then((res) => {
         setIsRun(false)
-        setLiked(p => !p)
```

## 3차 → 4차: 오류 문구

> [!CAUTION]
> **문제: 실패했다는 안내가 없다**
>
> 값은 되돌렸지만 `role="alert"` 문구를 만들지 않았다. 실패하면 켜고, 다시 누르면 끈다.

```diff
     setLiked(p => !p)
+    setIsError(false)
```

```diff
         setCount(p => prevCount)
+        setIsError(true)
     })
```

```diff
+      {isError && <span role="alert">요청에 실패했습니다</span>}
```

## 잘한 점

> [!TIP]
> **실패 메시지가 가리키는 곳만 고쳤다**
>
> 2차에서 "기대 좋아요 취소 / 실제 좋아요"가 나오자 18초 만에 `setLiked`만 옮겼다. [토스트](../toast-150234/README.md)에서 같은 검사가 실패하는 동안 다른 곳을 고쳤던 것과 다르다.

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!WARNING]
> **비효율: 되돌릴 때 예전 값으로 덮어쓴다**
>
> 요청 중에 다른 사람의 좋아요로 수가 바뀌면 `prevCount`가 그 변경까지 지운다. 지금 코드에는 수를 바꾸는 곳이 이 버튼뿐이라 드러나지 않는다. 내가 바꾼 만큼만 반대로 되돌리면 이런 경우에도 맞고, 변수 두 개도 없어진다.

```diff
-    let prevCount = count
-    let prevLiked = liked
     setIsRun(true)
```

```diff
-        setLiked(p => prevLiked)
-        setCount(p => prevCount)
+        setLiked(p => !p)
+        setCount(p => p-delta)
         setIsError(true)
```

> [!WARNING]
> **비효율: `setIsRun(false)`가 성공과 실패에 한 번씩 있다**
>
> 결과와 상관없이 해야 하는 일은 `finally`에 한 번만 쓴다. 한쪽에서 빠뜨려 버튼이 계속 꺼져 있는 실수도 막는다.

```diff
-    toggleLike(!liked).then((res) => {
-        setIsRun(false)
-    }).catch(() => {
-        setIsRun(false)
+    toggleLike(!liked).catch(() => {
```

```diff
         setIsError(true)
-    })
+    }).finally(() => setIsRun(false))
```
