# 동시 2개 제한 업로드 큐 (다시 풀기) 리뷰

미통과 · 9:11 / 30:00 · 정답 열어 봄 · [그날의 정리](../../../2027/01/2027-01-01.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-fail.tsx) | 7:30 | 실패 | 시작하면 앞의 2개만 업로드하고 버튼이 꺼진다<br>하나가 끝나면 다음 파일을 시작한다<br>실패해도 실패로 표시하고 다음 파일을 시작한다<br>동시에 2개를 넘지 않고, 모두 끝나면 안내한다 |
| [2차](2-fail.tsx) | 9:11 | 실패 | 하나가 끝나면 다음 파일을 시작한다<br>동시에 2개를 넘지 않고, 모두 끝나면 안내한다 |

## 1차 → 2차: 시작 표시

> [!CAUTION]
> **문제: 업로드를 시작해도 "대기"로 남는다**
>
> 상태를 `onProgress`에서만 바꿔서, 첫 진행률이 오기 전까지 "0%"가 나오지 않았다.

```diff
+    if(file){
+      setFileList(prev => prev.map(p => p.name !== file ? p : {name : file, status : `0%`}))
+    }
     upload(file, (percent) => {
```

## 잘한 점

> [!TIP]
> **묶음 대신 하나가 끝나면 다음 하나를 시작하게 바꿨다**
>
> [첫 번째 풀이](../upload-queue-223605/README.md)에서 놓친 "바로 다음"을 구조로 반영했다. 실패했을 때 다음 파일을 시작하는 검사는 이 구조로 통과했다.

```diff
+           if(currentIndex.current < files.length)
+            onUpload(files[++currentIndex.current])
```

## 통과하려면

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!CAUTION]
> **문제: 100%를 완료로 본다**
>
> 100%는 진행률일 뿐이고, 끝났다는 신호는 `upload`가 돌려준 Promise다. 그래서 100% 알림 없이 끝나면 다음 파일이 시작되지 않는다. 100%가 온 뒤에 실패하면 반대로 다음 파일을 두 번 시작해서, 동시에 2개까지라는 제한도 깨질 수 있다.
>
> `then`을 쓴 것 자체는 문제가 아니다. 아래처럼 `then`으로도 통과한다. 성공과 실패를 글자로 바꾼 뒤, 다음 파일은 한곳에서만 시작한다.

```diff
     upload(file, (percent) => {
-      if(percent === 100){
-        if(currentIndex.current < files.length){
-          onUpload(files[++currentIndex.current])
-        }
-      }
-            setFileList(prev => prev.map(p => p.name !== file ? p : {name : file, status : percent === 100 ? "성공" : `${percent}%`}))
-          }).catch(() => {
-           if(currentIndex.current < files.length)
-            onUpload(files[++currentIndex.current])
-            setFileList(prev => prev.map(p => p.name !== file ? p : {name : file, status : '실패'}))
-          })
+      setFileList(prev => prev.map(p => p.name !== file ? p : {name : file, status : `${percent}%`}))
+    }).then(() => "완료", () => "실패").then((status) => {
+      setFileList(prev => prev.map(p => p.name !== file ? p : {name : file, status}))
+      onUpload(files[++currentIndex.current])
+    })
   }
```

> [!CAUTION]
> **문제: 끝났을 때의 글자가 다르다**
>
> 첫 번째 풀이와 같다. "성공"은 "완료"로, 안내 문구의 마침표는 없애야 한다.

```diff
-  const done = fileList.every((file) => file.status === "성공" || file.status === "실패")
+  const done = fileList.every((file) => file.status === "완료" || file.status === "실패")
```

```diff
-      {done && <p>모두 끝났습니다.</p>}
+      {done && <p>모두 끝났습니다</p>}
```
