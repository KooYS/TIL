import { useState, useEffect , useRef } from "react";

type Props = { loadPage: (page: number) => Promise<string[]> };

export default function App({ loadPage }: Props) {
  const [items, setItems] = useState<string[]>([]);
  const [load, setLoad] = useState(false)
  const [done, setDone] = useState(false)
  const sentinelRef = useRef(null)
  const cancelled = useRef(false)
  const finish = useRef(false)
  const page = useRef(0)


  useEffect( () => {

    async function next() {
      if(cancelled.current || finish.current) return;
      setLoad(true)
      cancelled.current = true
      try {
        const list = await loadPage(++page.current)
        if(list.length === 0){
          finish.current = true
          setDone(true)
        }
        else setItems(p => [...p, ...list])
      }
      finally {
        setLoad(false)
        cancelled.current = false
      }
    }

    next()

    const observer = new IntersectionObserver((entries) => {
      if(entries.some(entry => entry.isIntersecting)) next()
    })
    if(sentinelRef.current) observer.observe(sentinelRef.current)
    
    return () => observer.disconnect(sentinelRef.current)
  },[])

  
  return (
    <div>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {done && <p>마지막입니다</p>}
      {load && <p>불러오는 중...</p>}
      <div ref={sentinelRef} data-testid="sentinel" />
    </div>
  );
}
