import { useState , useRef, useEffect } from "react";

type Toast = { id: number; text: string };




const ToastComponent = ({id, text, remove} : Toast & {remove : (id : number) => void}) => {
  useEffect(() => {
    const timeoutId = setTimeout(()=> {
      remove(id)
    },3000)
    return () => clearTimeout(timeoutId)
  },[])

  return <li key={id}>
      <span>{text}</span>
      <button onClick={()=> remove(id)}>닫기</button>
  </li>
}

export default function App() {
  const [toasts,setToasts] = useState<Toast[]>([]);
  const nextIdRef = useRef(0)

  const onAdd = () => {
    const next = ++nextIdRef.current
    const newToast = {
      id : next,
      text : `알림 ${next}`
    }
    setToasts(p => [...p, newToast].slice(-3))
  }

  const onRemove = (id : number) => {
    setToasts(prev => prev.filter(p => p.id !== id))
  }
  return (
    <div>
      <button onClick={onAdd}>알림 추가</button>
      <ul>
        {toasts.map((toast) => (
          <ToastComponent key={toast.id} {...toast} remove={onRemove}/>
        ))}
      </ul>
    </div>
  );
}
