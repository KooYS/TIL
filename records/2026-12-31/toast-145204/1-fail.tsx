import { useState, useEffect } from "react";

type Toast = { id: number; text: string };

export default function App() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [current, setCurrent] = useState(0)
  const [deleteList, setDeleteList] = useState<number[]>([])


  const deleteToast = (id : number) => {
    
  } 

  const onAdd = () => {
    const next = current + 1 > 3 ? 1 : current + 1
    if(toasts.filter(p=> p.id === next).length > 0) return;
    const timeoutId = setTimeout(() => {
      console.log(next, "!!!!")
      setDeleteList(p => [...p, next])
    },3000)
    setToasts((prev) => [...prev , {
      id : next,
      text: `알림 ${next}`,
      timeoutId
    }])
    setCurrent(next)
  }

  useEffect(()=> {
    for(const id of deleteList){
      console.log(id)
      const toast = toasts.find(p => p.id === id)
      if(!toast) return;
      clearTimeout(toasts.timeoutId)
      setToasts((prev) => prev.filter(p => p.id !== id))
      setDeleteList(p => p.filter(p=> p!==id))
      break;
    }
  },[deleteList])


  const onClose = (id: number) => {
      setDeleteList(p => [...p, id])
  }

  
  return (
    <div>
      <button onClick={onAdd}>알림 추가</button>
      <ul>
        {toasts.map((toast) => (
          <li key={toast.id}>
            <span>{toast.text}</span>
            <button onClick={() => onClose(toast.id)}>닫기</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
