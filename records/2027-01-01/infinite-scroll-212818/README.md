# IntersectionObserver 무한 스크롤 (다시 풀기) 리뷰

1번 만에 통과 · 5:17 / 25:00 · [그날의 정리](../../../2027/01/2027-01-01.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-pass.tsx) | 5:17 | 통과 |  |

## 잘한 점

> [!TIP]
> **앞에서 일곱 번 걸린 부분을 처음부터 맞게 썼다**
>
> "요청 중"과 "끝남"을 ref 두 개로 나눴고, 쓸모없던 `done` 확인도 뺐다. 아래는 [첫 번째 풀이](../infinite-scroll-210636/README.md)의 7차와 비교한 것이다.

```diff
-      if(finish.current || cancelled.current || done) return;
+      if(cancelled.current || finish.current) return;
```

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!CAUTION]
> **문제: 한 페이지가 화면을 다 채우지 못하면 멈춘다**
>
> `IntersectionObserver`는 보이는지가 **바뀔 때만** 알려 준다. 항목이 적어서 sentinel이 계속 보이면 다시 알려 주지 않아 2페이지를 부르지 않는다. 같은 규칙으로 움직이는 가짜 observer로 확인했다. 요청이 끝날 때 감시를 다시 걸면 지금 상태를 한 번 더 받는다.

```diff
         setLoad(false)
         cancelled.current = false
+        if(sentinelRef.current && !finish.current){
+          observer.unobserve(sentinelRef.current)
+          observer.observe(sentinelRef.current)
+        }
       }
```

> [!CAUTION]
> **문제: 실패한 페이지를 건너뛴다**
>
> 첫 번째 풀이에도 있던 문제다. 번호는 성공한 뒤에 올린다.

```diff
-        const list = await loadPage(++page.current)
+        const list = await loadPage(page.current + 1)
+        page.current += 1
```
