# 신호등 (다시 풀기) 리뷰

1번 만에 통과 · 4:09 / 10:00 · [그날의 정리](../../../2026/12/2026-12-31.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-pass.tsx) | 4:09 | 통과 | |

## 잘한 점

> [!TIP]
> **바뀌지 않는 색 목록을 컴포넌트 밖 상수로 뺐다**
>
> [앞서 푼 코드](../traffic-light-140615/README.md)에서는 색 목록이 state에 있었고 개수 3이 `current === 2`로 박혀 있었다. 이번에는 바뀌는 값인 `index`만 state로 두고, 다음 색은 목록 길이로 나눈 나머지로 구했다. 색을 더해도 목록만 고치면 된다.

```tsx
setIndex(p => (p+1) % COLORS.length)
```

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!WARNING]
> **비효율: 한 번만 실행할 타이머에 `setInterval`을 썼다**
>
> 색이 바뀌면 cleanup이 interval을 지우고 새로 만든다. 그래서 interval마다 한 번씩만 실행되고, 동작은 `setTimeout`과 같다. 반복은 `index`가 바뀔 때마다 다시 실행되는 effect가 맡고 있으니, "이 시간 뒤에 한 번"이라는 뜻이 드러나는 `setTimeout`이 맞다.

```diff
-    const id = setInterval(() => {
+    const id = setTimeout(() => {
       setIndex(p => (p+1) % COLORS.length)
     },COLORS[index].time)
 
-    return () => clearInterval(id)
+    return () => clearTimeout(id)
   },[index])
```
