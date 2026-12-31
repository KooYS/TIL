# 토스트 알림 (세 번째) 리뷰

1번 만에 통과 · 9:07 / 20:00 · 통과 후 정답 열어 봄 · [그날의 정리](../../../2026/12/2026-12-31.md)

| 채점 | 시간 | 결과 | 틀린 검사 |
| --- | --- | --- | --- |
| [1차](1-pass.tsx) | 9:07 | 통과 | |

## 잘한 점

> [!TIP]
> **토스트를 컴포넌트로 나누고 타이머를 그 안에 뒀다**
>
> 토스트가 나타나면 타이머를 걸고, 사라지면 cleanup이 지운다. 닫기를 누르거나 밀려나도 같은 cleanup이 처리한다. [앞서 푼 코드](../toast-150234/README.md)에 있던 `deleteList` state와 `timeoutId` 관리가 통째로 없어졌다.

```tsx
useEffect(() => {
  const timeoutId = setTimeout(()=> {
    remove(id)
  },3000)
  return () => clearTimeout(timeoutId)
},[])
```

> [!TIP]
> **번호는 계속 늘리고, 넣은 뒤에 마지막 3개만 남겼다**
>
> 앞의 두 번에서 틀렸던 "번호는 다시 쓰지 않는다"와 "밀려난다"를 처음부터 맞게 썼다. 번호는 화면에 직접 그리는 값이 아니라서 ref로 센 것도 맞다.

```tsx
setToasts(p => [...p, newToast].slice(-3))
```

## 통과했지만 고칠 점

여기부터의 diff는 직접 고친 코드가 아니라 제안이다.

> [!WARNING]
> **비효율: 의존성 `[]`이 맞는 이유가 코드에 드러나지 않는다**
>
> 지금은 `[]`로 두어도 맞게 동작한다. `id`는 `key`로 고정돼 있고, `remove`는 렌더마다 새 함수지만 하는 일이 늘 같다. 다만 이 전제는 `App`을 봐야 알 수 있고, `exhaustive-deps` 규칙은 경고를 낸다.
>
> 경고를 없애려고 `[id, remove]`만 넣으면 토스트를 추가하거나 닫을 때마다 모든 타이머가 다시 시작돼서 검사 2개가 실패한다. `remove`를 `useCallback`으로 고정하고 함께 넣어야 한다.

```diff
     return () => clearTimeout(timeoutId)
-  },[])
+  },[id, remove])
```

```diff
-  const onRemove = (id : number) => {
+  const onRemove = useCallback((id : number) => {
     setToasts(prev => prev.filter(p => p.id !== id))
-  }
+  }, [])
```

> [!WARNING]
> **비효율: `li`의 `key`는 필요 없다**
>
> `key`는 `map`이 돌려주는 바깥 요소에만 있으면 된다. 이미 `<ToastComponent key={toast.id}>`에 있다.

```diff
-  return <li key={id}>
+  return <li>
```
