# 검색 API 연동 리뷰

2번 만에 통과 · 3:32 / 25:00 · 정답 열어 봄 · [그날의 정리](../../../2026/12/2026-12-31.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-fail.tsx) | 2:55 | 실패 | 검색어를 지우면 호출하지 않고 목록을 비운다 |
| [2차](2-pass.tsx) | 3:32 | 통과 | |

## 1차 → 2차: 빈 검색어

> [!CAUTION]
> **문제: 검색어를 지워도 300ms 뒤에 `search("")`를 부른다**
>
> effect가 검색어와 상관없이 타이머를 걸어서, 빈 검색어로도 한 번 더 호출됐다. 목록은 `result.query === query` 비교 덕분에 이미 비어 있었고, 호출만 막으면 됐다.

```diff
     let ignore = false;
 
+    if(query.trim() === "") return;
+
     const id = setTimeout(() => {
```

## 잘한 점

> [!TIP]
> **어제 7번 걸린 구조를 처음부터 바르게 짰다**
>
> 키 이벤트가 아니라 `query`가 바뀔 때 effect를 돌리고, cleanup에서 `ignore = true`와 `clearTimeout`을 같이 했다. 보여 줄 목록도 state로 따로 두지 않고 `result.query === query`로 계산해서, 늦게 온 응답과 빈 검색어를 한 줄로 처리했다.

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!CAUTION]
> **문제: 요청이 실패하면 아무것도 알리지 않는다**
>
> `then`에 실패 처리가 없어서, `search`가 실패하면 처리되지 않은 Promise 오류가 나고 화면은 아무 안내 없이 멈춘다. 실패도 어느 검색어의 결과인지와 함께 저장하고 `role="alert"`로 알린다. 어제 리뷰에서도 남아 있던 문제다. diff의 `q`는 아래 끝 공백 제안에서 만드는 다듬은 검색어다.

```diff
-type ResultType = {query : string , items: string[]}
+type ResultType = {query : string , items: string[], failed?: boolean}
@@
       search(q).then(items => {
         if(!ignore) setResult({query: q, items})
-      })
+      }, () => {
+        if(!ignore) setResult({query: q, items: [], failed: true})
+      })
@@
+      {result.query === q && result.failed && <p role="alert">검색에 실패했다</p>}
       <ul>
```

> [!WARNING]
> **비효율: 끝에 공백만 쳐도 다시 요청한다**
>
> 가드에서만 `trim`하고 effect는 `query` 원문에 걸려 있어서, "re" 뒤에 공백을 치면 같은 검색을 한 번 더 보낸다(직접 돌려 확인: 호출 2번). 다듬은 검색어를 렌더에서 한 번 만들고, 그 값으로 요청하고 비교한다.
>
> 의존성 배열에 `search`도 넣는다. props로 받은 함수라 바뀌면 새 함수로 다시 검색해야 하고, 빼 두면 lint 경고가 난다.

```diff
   const [result, setResult] = useState<ResultType>({query : "" , items : []})
+  const q = query.trim()
@@
-    if(query.trim() === "") return;
+    if(q === "") return;
 
     const id = setTimeout(() => {
-      search(query).then(items => {
-        if(!ignore) setResult({query, items})
+      search(q).then(items => {
+        if(!ignore) setResult({query: q, items})
@@
-  },[query])
+  },[q, search])
 
-  const rows = result.query === query ? result.items : []
+  const rows = result.query === q ? result.items : []
```
