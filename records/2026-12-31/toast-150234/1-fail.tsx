import { useState , useEffect} from "react";

type Toast = { id: number; text: string };

export default function App() {
  const [toasts,setToasts] = useState<Toast[]>([]);
  const [currentId, setCurrentId] = useState(0)
  const [deleteList, setDeleteList] = useState<number[]>([])
  
  const onAdd = () => {
    const newId = currentId + 1 > 3 ? 1 : currentId + 1
    if(toasts.filter(p=>p.id === newId).length > 0) return;
    
    const newToast = {
      id : newId,
      text : `알림 ${newId}`
    }
    setToasts(prev => [...prev, newToast])
    setCurrentId(newId)
    setTimeout(() => {
      setDeleteList(p => [...p, newId])
    },3000)
  }


  useEffect(()=> {
    for(const id of deleteList ){
      setToasts((prev) => prev.filter(p => p.id !== id))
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
