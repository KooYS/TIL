# 토스트 알림 (다시 풀기) 리뷰

6번 만에 통과 · 15:34 / 20:00 · 정답 열어 봄 · [그날의 정리](../../../2026/12/2026-12-31.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-fail.tsx) | 9:31 | 실패 | 최대 3개까지만 보이고 오래된 것부터 밀려난다<br>닫기를 누르면 그 토스트만 사라진다 |
| [2차](2-fail.tsx) | 10:13 | 실패 | 최대 3개까지만 보이고 오래된 것부터 밀려난다 |
| [3차](3-fail.tsx) | 10:31 | 실패 | 최대 3개까지만 보이고 오래된 것부터 밀려난다 |
| [4차](4-fail.tsx) | 11:18 | 실패 | 최대 3개까지만 보이고 오래된 것부터 밀려난다 |
| [5차](5-fail.tsx) | 13:25 | 실패 | 최대 3개까지만 보이고 오래된 것부터 밀려난다 |
| [6차](6-pass.tsx) | 15:34 | 통과 | |

## 1차 → 2차: 번호

> [!CAUTION]
> **문제: 번호를 1~3으로 돌려 썼다**
>
> 4번째 추가에서 번호가 1로 돌아가고, 1이 아직 있으니 추가하지 않았다. 번호를 계속 늘려서 "닫기" 검사는 풀렸다. 하지만 개수 제한을 "3개면 추가를 막는다"로 바꿔서 "밀려난다" 검사는 계속 실패했다.

```diff
-    const newId = currentId + 1 > 3 ? 1 : currentId + 1
-    if(toasts.filter(p=>p.id === newId).length > 0) return;
+    const newId = currentId + 1
+    if(toasts.length > 2) return;
```

## 2차 → 5차: 실패한 검사와 다른 곳을 고쳤다

> [!WARNING]
> **비효율: 네 번 연속 같은 검사가 실패했는데 타이머만 고쳤다**
>
> 3차는 2차와 똑같은 코드였다. 4차는 타이머 id를 저장했고, 5차는 지울 때 그 타이머를 지웠다. 실패 메시지는 내내 "기대 [알림 2, 3, 4] / 실제 [알림 1, 2, 3]"이었다. 이 메시지는 "4번째를 넣고 1을 빼야 하는데, 4를 안 넣었다"는 뜻이라 타이머와 관계가 없다.

```diff
-    setTimeout(() => {
+    const timeoutId = setTimeout(() => {
       setDeleteList(p => [...p, newId])
     },3000)
```

```diff
     for(const id of deleteList ){
+      const toast = toasts.find(p => p.id === id)
+      if(!toast) continue;
       setToasts((prev) => prev.filter(p => p.id !== id))
+      clearTimeout(toast.timeoutId)
     }
```

## 5차 → 6차: 밀어내기

> [!CAUTION]
> **문제: 3개가 차면 추가를 막았다**
>
> 요구사항은 막는 게 아니라 넣고 가장 오래된 것을 빼는 것이다. 막는 줄을 지우고 넣은 뒤 마지막 3개만 남기니 바로 통과했다.

```diff
     const newId = currentId + 1
-    if(toasts.length > 2) return;
@@
-    setToasts(prev => [...prev, newToast])
+    setToasts(prev => [...prev, newToast].slice(-3))
```

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!WARNING]
> **비효율: 지울 id를 state에 모았다가 effect에서 지운다**
>
> 지우는 일은 타이머나 닫기 버튼이 불릴 때 한 번 하면 된다. `deleteList`를 거치면 렌더가 한 번 더 일어나고, 목록은 비우지 않아서 계속 늘어난다. effect는 그 전체를 매번 다시 돈다. `remove` 함수 하나로 바로 지우면 state 하나와 effect가 통째로 없어진다.

```diff
-import { useState , useEffect} from "react";
+import { useState } from "react";
@@
-  const [deleteList, setDeleteList] = useState<number[]>([])
-  
+
+  const remove = (id: number) => setToasts(prev => prev.filter(p => p.id !== id))
+
   const onAdd = () => {
@@
     const timeoutId = setTimeout(() => {
-      setDeleteList(p => [...p, newId])
+      remove(newId)
     },3000)
@@
-  useEffect(()=> {
-    for(const id of deleteList ){
-      const toast = toasts.find(p => p.id === id)
-      if(!toast) continue;
-      setToasts((prev) => prev.filter(p => p.id !== id))
-      clearTimeout(toast.timeoutId)
-    }
-  },[deleteList])
@@
-            <button onClick={() => setDeleteList(p => [...p, toast.id])}>닫기</button>
+            <button onClick={() => {
+              clearTimeout(toast.timeoutId)
+              remove(toast.id)
+            }}>닫기</button>
```

> [!CAUTION]
> **문제: `timeoutId`의 타입이 `string`이다**
>
> 브라우저의 `setTimeout`은 숫자를 돌려준다. 채점기는 타입 검사를 하지 않아서 통과했지만, `tsc`로 검사하면 추가하는 곳과 `clearTimeout`을 부르는 곳 두 군데에서 오류가 난다.

```diff
-type Toast = { id: number; text: string , timeoutId: string};
+type Toast = { id: number; text: string , timeoutId: number};
```
