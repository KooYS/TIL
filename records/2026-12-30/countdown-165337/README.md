# 카운트다운 타이머 리뷰

3번 만에 통과 · 15:52 / 15:00 · [그날의 정리](../../../2026/12/2026-12-30.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-fail.tsx) | 15:12 | 실패 | 리셋하면 처음 값으로 돌아가고 멈춘다<br>React 경고·정리 누락이 없다 |
| [2차](2-fail.tsx) | 15:31 | 실패 | React 경고·정리 누락이 없다 |
| [3차](3-pass.tsx) | 15:52 | 통과 | |

## 1차 → 2차: 리셋

> [!CAUTION]
> **문제: 리셋 버튼이 없는 동작을 부른다**
>
> 초기화 코드는 `"reset"`일 때만 실행되는데 버튼은 `"ready"`를 넣었다. `"ready"`를 처리하는 곳이 없어서 숫자도 그대로고 타이머도 계속 돈다.

```diff
-      <button onClick={() => setStatus("ready")}>리셋</button>
+      <button onClick={() => setStatus("reset")}>리셋</button>
```

## 2차 → 3차: 타이머 정리

> [!CAUTION]
> **문제: interval을 만든 effect에 cleanup이 없다**
>
> 화면에서 사라진 뒤에도 interval이 계속 돈다.

```diff
       timeRef.current = setInterval(() => {
         setSec(p=> p-1)
       },1000)  
+
+
+    return () => {
+      clearInterval(timeRef.current)
+      timeRef.current = null
+    }
   },[seconds, status])
```

두 번 다 다른 곳을 건드리지 않고 원인만 고쳤다.

## 잘한 점

> [!TIP]
> **`setSec(p => p - 1)`로 이전 값을 받아서 줄였다**
>
> interval 콜백은 만들어질 때의 `sec`를 기억한다. `setSec(sec - 1)`로 썼다면 계속 같은 값이 됐을 것이다.

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!CAUTION]
> **문제: 0초까지 간 뒤 리셋하면 "끝"이 남는다**
>
> 리셋을 누르는 순간 `sec`는 아직 0이라, `setStatus("end")`가 `"reset"`을 덮어쓴다. 숫자는 돌아오는데 "끝"은 그대로 보인다. 테스트는 이 경우를 검사하지 않는다.
>
> 끝났는지는 `sec`만 보면 알 수 있으니 상태로 따로 저장하지 않는다.

```diff
     if(sec === 0) {
-      setStatus("end")
       clearInterval(timeRef.current)
       timeRef.current = null
     }
```

```diff
-      {status === 'end' && <p>끝</p>}
+      {sec === 0 && <p>끝</p>}
```

> [!WARNING]
> **비효율: 상태가 다섯 개다**
>
> 화면에 필요한 것은 "돌고 있는가"와 "몇 초 남았는가"뿐이다. 상태를 줄이면 처리할 경우도 같이 줄어든다.
>
> `useRef(null)`에 interval id를 넣어서 나는 타입 오류와, 만들어 놓고 쓰지 않은 `Status` 타입도 함께 없어진다.

```diff
-type Status = "ready" | "end" | "stop" | "go" | "reset"
-  const timeRef = useRef(null)
   const [sec , setSec] = useState(seconds)
-  const [status, setStatus] = useState("ready")
+  const [running, setRunning] = useState(false)
+  const done = sec === 0
```

> [!WARNING]
> **비효율: 같은 정리 코드가 네 번 나온다**
>
> 3차에서 넣은 cleanup이 일시정지, 끝, 리셋, 언마운트를 모두 정리한다. 두 번째 effect의 `clearInterval` 세 번은 지워도 똑같이 동작한다.
>
> 리셋은 버튼을 눌렀을 때 한 번 하는 일이라 effect가 아니라 클릭 핸들러에 둔다. 그러면 두 번째 effect가 통째로 필요 없다.

```diff
   useEffect(() => {
-      if(timeRef.current ) return;
-
-      if(status == "go")
-      timeRef.current = setInterval(() => {
-        setSec(p=> p-1)
-      },1000)  
-
-
-    return () => {
-      clearInterval(timeRef.current)
-      timeRef.current = null
-    }
-  },[seconds, status])
+    if (!running || done) return;
+    const id = setInterval(() => {
+      setSec(p=> p-1)
+    },1000)
+    return () => clearInterval(id)
+  },[running, done])
```

```diff
-  useEffect(()=> {
-    if(sec === 0) {
-      clearInterval(timeRef.current)
-      timeRef.current = null
-    }
-
-    if(status === 'stop') {
-      clearInterval(timeRef.current)
-      timeRef.current = null
-    }
-    if(status === 'reset') {
-      clearInterval(timeRef.current)
-      timeRef.current = null
-      setSec(seconds)
-    }
-    
-  },[sec, status])
+  const reset = () => {
+    setRunning(false)
+    setSec(seconds)
+  }
```

버튼은 `setRunning(true)`, `setRunning(false)`, `reset`을 부르고, "끝"은 `done`일 때 보여 준다.
