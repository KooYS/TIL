# 카운트다운 타이머 리뷰

1번 만에 통과 · 4:47 / 15:00 · [그날의 정리](../../../2026/12/2026-12-30.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-pass.tsx) | 4:47 | 통과 | |

## 잘한 점

> [!TIP]
> **"돌고 있는가"와 "몇 초 남았는가"만 상태로 뒀다**
>
> 끝났는지는 `time`으로 계산하고, 리셋은 클릭 핸들러에서 처리했다. [앞서 푼 코드](../countdown-165337/README.md)에 있던 "0초 뒤에 리셋하면 끝이 남는 버그"도 없어졌다.

```tsx
const [time, setTime] = useState(seconds)
const [isRun, setIsRun] = useState(false)
const done = time === 0
const onReset = () => {
  setTime(seconds)
  setIsRun(false)
}
```

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!CAUTION]
> **문제: 0초가 된 뒤에도 interval이 계속 돈다**
>
> 0이 돼도 `isRun`은 `true`라서 cleanup이 실행되지 않는다. `Math.max(0, p-1)`이 숫자를 0에 묶어 둬서 화면만 멈춘 것처럼 보인다. 테스트도 숫자만 보기 때문에 통과한다.
>
> `done`을 조건과 의존성에 넣으면 0이 되는 순간 cleanup이 interval을 지운다.

```diff
-    if(!isRun) return;
+    if(!isRun || done) return;
```

```diff
     return () => clearInterval(id)
-  },[isRun])
+  },[isRun, done])
```
