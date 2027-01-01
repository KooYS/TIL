# 작업 상태 폴링 리뷰

3번 만에 통과 · 8:42 / 25:00 · [그날의 정리](../../../2027/01/2027-01-01.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-fail.tsx) | 5:05 | 실패 | 나타나자마자 한 번 호출하고 처음에는 대기 중이다<br>응답을 보여 주고 2초 뒤에 다시 호출한다<br>응답을 기다리는 동안에는 새로 호출하지 않는다<br>done 이 오면 멈춘다<br>실패하면 멈추고 오류와 다시 시도 버튼을 보여 준다<br>다시 시도하면 바로 호출하고 폴링을 이어 간다<br>중지하면 응답이 와도 다음 호출을 예약하지 않는다<br>사라지면 예약된 호출을 정리한다 |
| [2차](2-fail.tsx) | 6:43 | 실패 | 나타나자마자 한 번 호출하고 처음에는 대기 중이다<br>응답을 보여 주고 2초 뒤에 다시 호출한다<br>응답을 기다리는 동안에는 새로 호출하지 않는다<br>done 이 오면 멈춘다<br>실패하면 멈추고 오류와 다시 시도 버튼을 보여 준다<br>다시 시도하면 바로 호출하고 폴링을 이어 간다<br>중지하면 응답이 와도 다음 호출을 예약하지 않는다<br>사라지면 예약된 호출을 정리한다 |
| [3차](3-pass.tsx) | 8:42 | 통과 |  |

## 1차 → 2차: 실패 처리

> [!CAUTION]
> **문제: 요청이 실패했을 때의 처리가 없다**
>
> `await fetchStatus()`가 실패하면 오류 문구도 "다시 시도" 버튼도 나오지 않는다. `try / catch`는 필요한 수정이었지만, 이때 난 실패의 원인은 아니어서 틀린 검사는 그대로였다.

```diff
+      catch {
+          setRunning(false)
+          setError(true)
+      }
```

## 2차 → 3차: 첫 호출

> [!CAUTION]
> **문제: 시작하는 곳이 없다**
>
> `running`이 `false`로 시작하는데 켜는 버튼은 오류가 나야 보인다. 그래서 첫 호출이 한 번도 없었고("기대: 1 / 실제: 0"), 나머지 검사도 그 때문에 함께 실패했다.

```diff
-  const [running, setRunning] = useState(false)
+  const [running, setRunning] = useState(true)
```

## 잘한 점

> [!TIP]
> **응답이 온 뒤에 다음 호출을 예약했다**
>
> `setInterval`이 아니라 응답 뒤 `setTimeout`이라서 서버가 느려도 요청이 겹치지 않는다. 중지와 정리도 `cancelled`와 `clearTimeout` 한곳에서 끝난다.

```diff
+          timer = setTimeout(poll, 2000)
```

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!CAUTION]
> **문제: 중지한 뒤에도 오류가 뜬다**
>
> 응답을 기다리는 동안 "중지"를 눌렀는데 그 요청이 실패하면 "오류가 발생했습니다"가 나온다. 성공한 쪽은 `cancelled`를 확인하지만 `catch`는 확인하지 않는다.

```diff
       catch {
+          if(cancelled) return;
           setRunning(false)
           setError(true)
```

> [!WARNING]
> **비효율: 부모가 다시 렌더되면 폴링이 처음부터 다시 시작된다**
>
> 부모가 `fetchStatus={() => ...}`처럼 인라인 함수를 넘기면 렌더마다 새 함수라서 effect가 다시 돈다. 부모를 두 번 더 렌더했더니 바로 3번 호출됐다. 최신 함수를 ref로 읽으면 1번만 호출된다.

```diff
+  const latestFetch = useRef(fetchStatus)
   useEffect(() => {
+    latestFetch.current = fetchStatus
+  })
 
+  useEffect(() => {
+
     if(!running) return;
```

```diff
-        const result = await fetchStatus()
+        const result = await latestFetch.current()
```

```diff
-  },[running, fetchStatus])
+  },[running])
```
