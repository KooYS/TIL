# 검색 API 연동 리뷰

7번 만에 통과 · 23:56 / 25:00 · [그날의 정리](../../../2026/12/2026-12-30.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-fail.tsx) | 7:17 | 실패 | 입력이 300ms 멈춘 뒤에 한 번 호출한다<br>빠르게 이어서 쓰면 마지막 검색어로만 호출한다<br>응답이 오면 결과를 보여 준다<br>늦게 온 옛 응답은 버린다<br>검색어를 지우면 호출하지 않고 목록을 비운다 |
| [2차](2-fail.tsx) | 14:28 | 실패 | 1차와 같음 |
| [3차](3-fail.tsx) | 14:38 | 실패 | 1차와 같음 |
| [4차](4-fail.tsx) | 20:38 | 실패 | 늦게 온 옛 응답은 버린다 |
| [5차](5-fail.tsx) | 23:06 | 실패 | 늦게 온 옛 응답은 버린다 |
| [6차](6-fail.tsx) | 23:28 | 실패 | 늦게 온 옛 응답은 버린다 |
| [7차](7-pass.tsx) | 23:56 | 통과 | |

2차는 빈 effect를 지웠고 3차는 300ms를 350ms로 바꿨다. 둘 다 원인이 아니어서 결과가 같았다.

## 3차 → 4차: 검색을 시작하는 기준

> [!CAUTION]
> **문제: 값이 아니라 키보드 이벤트를 기준으로 검색한다**
>
> 다섯 검사가 모두 실패한 이유는 하나다. 테스트는 입력값만 바꾸고 키 이벤트는 내지 않아서 `search`가 한 번도 호출되지 않았다. 마우스로 붙여넣을 때도 키 이벤트가 없으니 실제 화면에서도 검색이 안 된다.
>
> `query`가 바뀔 때 실행되는 effect로 옮겨서 네 개가 한 번에 통과했다.

```diff
-    lockRef.current = setTimeout(() => {
-      search(query).then((res) => {
-        setList(res)
+    let ignore = false
+    const id = setTimeout(() => {
+      search(query).then(res => {
+        if(!ignore) setList(res)
+        ignore = true
       })
-    },350)
-  }
+    },300)
 
+    return () => {
+        ignore = false
+        clearTimeout(id)
+      }
+    
+  },[query, search])
```

## 6차 → 7차: 옛 응답 버리기

> [!CAUTION]
> **문제: cleanup이 `ignore`를 켜지 않는다**
>
> 검색어가 바뀌면 cleanup이 이전 요청의 `ignore`를 `true`로 만들어야 늦게 온 응답을 버린다. `false`를 넣으면 아무 일도 하지 않는다.
>
> 5차에서 넣은 query 비교는 옛 결과가 보이는 것만 막았다. 옛 응답이 `response`를 덮어써서 목록이 비었고, 그래서 5차와 6차도 실패했다. 4차 코드에서 이 한 줄만 바꿔도 모든 검사를 통과한다.

```diff
     return () => {
-        ignore = false
+        ignore = true
         clearTimeout(id)
       }
```

## 잘한 점

> [!TIP]
> **응답에 검색어를 함께 저장하고, 보여 줄 목록은 계산했다**
>
> 검색어를 지우거나 바꾸면 `query`가 달라져서 목록이 바로 비워진다. effect에서 `setList([])`를 부를 필요가 없다.

```tsx
const items = response.query === query ? response.items : []
```

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!CAUTION]
> **문제: 요청이 실패하면 아무 안내도 없다**
>
> `search`가 실패하면 처리되지 않은 오류가 되고, 화면은 빈 목록 그대로다. 사용자는 결과가 없는 것인지 실패한 것인지 알 수 없다.

```diff
-  const [response, setResponse] = useState({query:"", items : [] as string[]})
+  const [response, setResponse] = useState({query:"", items : [] as string[], failed: false})
```

```diff
       search(query).then(items => {
-        if(!ignore) setResponse({query, items})
+        if(!ignore) setResponse({query, items, failed: false})
+      }).catch(() => {
+        if(!ignore) setResponse({query, items: [], failed: true})
       })
```

```diff
+      {response.failed && response.query === query && <p role="alert">검색에 실패했습니다</p>}
       <ul>{
```

> [!CAUTION]
> **문제: 끝에 공백을 치면 결과가 사라진다**
>
> 비어 있는지는 `trim()`한 값으로 보면서 검색은 원래 값으로 한다. `"re"` 뒤에 공백을 치면 `"re "`로 다시 요청하고 결과는 0개가 된다. `trim()`한 값 하나로 통일한다.

```diff
+  const term = query.trim()
+
   useEffect(() => {
-    if(query.trim() === "") {
+    if(term === "") {
       return
```

```diff
-      search(query).then(items => {
-        if(!ignore) setResponse({query, items})
+      search(term).then(items => {
+        if(!ignore) setResponse({query: term, items})
       })
```

```diff
-  },[query, search])
+  },[term, search])
 
-  const items = response.query === query ? response.items : []
+  const items = response.query === term ? response.items : []
```

> [!WARNING]
> **비효율: 쓰지 않는 코드가 남아 있다**
>
> `list`와 `useRef`는 이제 쓰는 곳이 없다. `useState<string>([])`에서 나는 타입 오류도 함께 없어진다.

```diff
-import { useState , useRef , useEffect } from "react";
+import { useState , useEffect } from "react";
```

```diff
   const [response, setResponse] = useState({query:"", items : [] as string[]})
-  const [list, setList] = useState<string>([])
```
