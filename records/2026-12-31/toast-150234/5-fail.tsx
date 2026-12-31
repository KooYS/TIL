import { useState , useEffect} from "react";

type Toast = { id: number; text: string , timeoutId: string};

export default function App() {
  const [toasts,setToasts] = useState<Toast[]>([]);
  const [currentId, setCurrentId] = useState(0)
  const [deleteList, setDeleteList] = useState<number[]>([])
  
  const onAdd = () => {
    const newId = currentId + 1
    if(toasts.length > 2) return;
    
    setCurrentId(newId)
    const timeoutId = setTimeout(() => {
      setDeleteList(p => [...p, newId])
    },3000)
        const newToast = {
      id : newId,
      text : `알림 ${newId}`,
      timeoutId
    }
    setToasts(prev => [...prev, newToast])
  }


  useEffect(()=> {
    for(const id of deleteList ){
      const toast = toasts.find(p => p.id === id)
      if(!toast) continue;
      setToasts((prev) => prev.filter(p => p.id !== id))
      clearTimeout(toast.timeoutId)
    }
  },[deleteList])

  return (
    <div>
      <button onClick={onAdd}>알림 추가</button>
      <ul>
        {toasts.map((toast) => (
          <li key={toast.id}>
            <span>{toast.text}</span>
            <button onClick={() => setDeleteList(p => [...p, toast.id])}>닫기</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
