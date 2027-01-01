# 동시 2개 제한 업로드 큐 (세 번째) 리뷰

6번 만에 통과 · 13:23 / 30:00 · [그날의 정리](../../../2027/01/2027-01-01.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-fail.tsx) | 8:38 | 실패 | 시작하면 앞의 2개만 업로드하고 버튼이 꺼진다<br>동시에 2개를 넘지 않고, 모두 끝나면 안내한다 |
| [2차](2-fail.tsx) | 11:05 | 실패 | 동시에 2개를 넘지 않고, 모두 끝나면 안내한다 |
| [3차](3-fail.tsx) | 11:17 | 실패 | 동시에 2개를 넘지 않고, 모두 끝나면 안내한다 |
| [4차](4-fail.tsx) | 11:58 | 실패 | 동시에 2개를 넘지 않고, 모두 끝나면 안내한다 |
| [5차](5-fail.tsx) | 13:06 | 실패 | 동시에 2개를 넘지 않고, 모두 끝나면 안내한다 |
| [6차](6-pass.tsx) | 13:23 | 통과 |  |

## 1차 → 2차: 버튼과 안내 문구

> [!CAUTION]
> **문제: 버튼이 꺼지지 않고, 끝나도 안내가 없다**
>
> 업로드 순서는 1차부터 맞았고, 화면에 보여 주는 두 가지가 빠져 있었다.

```diff
-      <button onClick={() => setStart(true)} >업로드 시작</button>
+      <button disabled={start} onClick={() => setStart(true)} >업로드 시작</button>
```

```diff
+      {done && <p>모두 끝났습니다</p>}
```

## 2차 → 6차: 안내 문구가 나오지 않는다

> [!CAUTION]
> **문제: 저장한 글자와 비교한 글자가 다르다**
>
> 저장은 `'완료'`로 하고 비교는 `'성공'`으로 해서 `done`이 항상 거짓이었다. 3, 4차는 문구에 마침표를 넣고 태그를 `li`로 바꿨는데, 문구는 2차에 이미 맞았다. 5차에 비교를 고쳤고, 3차에 넣은 마침표를 6차에 빼서 통과했다.

```diff
-  const done = files.every(name => statuses[name] === '성공' || statuses[name] === '실패')
+  const done = files.every(name => statuses[name] === '완료' || statuses[name] === '실패')
```

```diff
-      {done && <p>모두 끝났습니다.</p>}
+      {done && <p>모두 끝났습니다</p>}
```

## 잘한 점

> [!TIP]
> **일꾼 두 개가 큐에서 하나씩 꺼내 간다**
>
> 앞의 두 풀이에서 막힌 "동시에 2개, 하나가 끝나면 바로 다음"이 이 구조 하나로 풀렸다. 다음 파일로 넘어가는 일이 `try / catch` 밖의 반복문에 있어서 실패해도 멈추지 않는다.

```diff
+      while(next < files.length){
+        const name = files[next++]
+        setStatus(name, 0)
```

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!CAUTION]
> **문제: 숫자를 넣는데 타입은 `string`이다**
>
> 진행률은 숫자인데 `Record<string,string>`이라 타입 검사에서 오류가 난다. 만들어 둔 `Status`를 쓰면 오류가 없어지고, 2~4차의 `=== '성공'`도 "겹치지 않는 비교"라는 타입 오류로 바로 드러난다.

```diff
-  const [statuses, setStatuses] = useState<Record<string,string>>({})
+  const [statuses, setStatuses] = useState<Record<string,Status>>({})
```

> [!WARNING]
> **비효율: 화면을 떠나도 남은 파일을 계속 올린다**
>
> effect에 cleanup이 없어서, 화면에서 사라진 뒤에도 일꾼이 다음 파일을 꺼낸다. 요구사항에는 없지만, 계속 올릴 이유가 없다면 새로 시작하는 것은 멈춘다.

```diff
     let next = 0
+    let cancelled = false
     async function worker () {
-      while(next < files.length){
+      while(!cancelled && next < files.length){
```

```diff
     worker()
     worker()
-    
+
+    return () => { cancelled = true }
   },[start])
```

> [!WARNING]
> **비효율: 파일이 없으면 누르기 전부터 "모두 끝났습니다"가 나온다**
>
> 빈 배열의 `every`는 항상 `true`다.

```diff
-      {done && <p>모두 끝났습니다</p>}
+      {start && done && <p>모두 끝났습니다</p>}
```
