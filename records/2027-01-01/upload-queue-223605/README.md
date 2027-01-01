# 동시 2개 제한 업로드 큐 리뷰

미통과 · 2:44 / 30:00 · [그날의 정리](../../../2027/01/2027-01-01.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-fail.tsx) | 0:36 | 실패 | 처음에는 모두 대기이고 업로드하지 않는다<br>시작하면 앞의 2개만 업로드하고 버튼이 꺼진다<br>진행률을 보여 준다<br>하나가 끝나면 다음 파일을 시작한다<br>실패해도 실패로 표시하고 다음 파일을 시작한다<br>동시에 2개를 넘지 않고, 모두 끝나면 안내한다 |
| [2차](2-fail.tsx) | 0:48 | 실패 | 시작하면 앞의 2개만 업로드하고 버튼이 꺼진다<br>진행률을 보여 준다<br>하나가 끝나면 다음 파일을 시작한다<br>실패해도 실패로 표시하고 다음 파일을 시작한다<br>동시에 2개를 넘지 않고, 모두 끝나면 안내한다 |
| [3차](3-fail.tsx) | 1:48 | 실패 | 시작하면 앞의 2개만 업로드하고 버튼이 꺼진다<br>진행률을 보여 준다<br>하나가 끝나면 다음 파일을 시작한다<br>실패해도 실패로 표시하고 다음 파일을 시작한다<br>동시에 2개를 넘지 않고, 모두 끝나면 안내한다 |
| [4차](4-fail.tsx) | 2:44 | 실패 | 시작하면 앞의 2개만 업로드하고 버튼이 꺼진다<br>하나가 끝나면 다음 파일을 시작한다<br>실패해도 실패로 표시하고 다음 파일을 시작한다<br>동시에 2개를 넘지 않고, 모두 끝나면 안내한다 |

## 1차 → 4차: 글자와 버튼

> [!CAUTION]
> **문제: 화면 글자와 버튼이 요구사항과 다르다**
>
> 이름 뒤의 빈칸, 빠진 `%`, 꺼지지 않는 버튼을 한 번에 하나씩 고쳤다. 맞는 수정이지만 업로드 순서는 그대로라 나머지 검사는 계속 실패했다.

```diff
-          <li key={file.name}>{`${file.name} : ${file.status}`}</li>
+          <li key={file.name}>{`${file.name}: ${file.status}`}</li>
```

```diff
-      <button onClick={() => setStart(true)}>업로드 시작</button>
+      <button disabled={start} onClick={() => setStart(true)}>업로드 시작</button>
```

```diff
-            setFileList(prev => prev.map(p => p.name !== file ? p : {name : file, status : percent === 100 ? "성공" : `${percent}`}))
+            setFileList(prev => prev.map(p => p.name !== file ? p : {name : file, status : percent === 100 ? "성공" : `${percent}%`}))
```

## 통과하려면

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!CAUTION]
> **문제: 두 개가 모두 끝나야 다음을 시작한다**
>
> `contains.every(...)`가 묶음 전체를 기다린다. 요구사항은 하나가 끝나면 바로 다음 파일이다. effect 세 개가 서로의 state를 바꾸며 이어져서 순서를 따라가기도 어렵다.
>
> 일꾼 함수 하나가 "꺼내고, 올리고, 끝나면 다음 것"을 반복하게 하고 두 번 부르면, 동시 2개와 바로 다음 시작이 함께 해결된다. 시작할 때 "0%"도 여기서 표시한다.

```diff
-  useEffect(()=> {
-    if(uploadList.length === 0) return;
-      for(const file of uploadList)
-      {
-          upload(file, (percent) => {
-            setFileList(prev => prev.map(p => p.name !== file ? p : {name : file, status : percent === 100 ? "성공" : `${percent}%`}))
-          }).catch(() => {
-            setFileList(prev => prev.map(p => p.name !== file ? p : {name : file, status : '실패'}))
-          })
-      }
-  },[uploadList])
+  const setStatus = (name: string, status: string) =>
+    setFileList(prev => prev.map(p => p.name !== name ? p : {name, status}))
 
-  useEffect(()=> {
-    const contains = fileList.filter(file => uploadList.includes(file.name))
-    if(uploadList.length > 0 && start && contains.every((file) => file.status === "성공" || file.status === "실패")){
-     
-      setUploadList(fileList.filter((file) => file.status !== "실패" && file.status !== "성공").slice(0,2).map(file => file.name))
+  const onStart = () => {
+    setStart(true)
+    let next = 0
+    async function worker() {
+      while(next < files.length){
+        const name = files[next++]
+        setStatus(name, '0%')
+        try {
+          await upload(name, (percent) => setStatus(name, `${percent}%`))
+          setStatus(name, '완료')
+        }
+        catch {
+          setStatus(name, '실패')
+        }
+      }
     }
-  },[fileList])
+    worker()
+    worker()
+  }
 
-  useEffect(()=> {
-    if(start)
-    setUploadList(files.slice(0,2))
-  },[start])
-
```

```diff
-      <button disabled={start} onClick={() => setStart(true)}>업로드 시작</button>
+      <button disabled={start} onClick={onStart}>업로드 시작</button>
```

> [!CAUTION]
> **문제: 끝났을 때의 글자가 다르다**
>
> 요구사항은 "성공"이 아니라 "완료"이고, 안내 문구 끝에는 마침표가 없다.

```diff
-  const done = fileList.every((file) => file.status === "성공" || file.status === "실패")
+  const done = fileList.every((file) => file.status === "완료" || file.status === "실패")
```

```diff
-      {done && <p>모두 끝났습니다.</p>}
+      {done && <p>모두 끝났습니다</p>}
```
