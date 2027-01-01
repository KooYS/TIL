import { useState, useEffect, useRef } from "react";

type Props = { loadPage: (page: number) => Promise<string[]> };

export default function App({ loadPage }: Props) {
  const [items, setItmes] = useState<string[]>([]);
  const [done, setDone] = useState(false)
  const [load, setLoad] = useState(false)
  const sentinel = useRef(null)
  const page = useRef(0)
  const cancelled = useRef(false)
  const finish = useRef(false)


  useEffect(() => {

   

    async function next() {
      if(finish.current || cancelled.current || done) return;
      cancelled.current = true
      setLoad(true)
      try{
        const list = await loadPage(++page.current)
        if(list.length === 0){ 
          finish.current = true
          setDone(true)
        }
        setItmes((p) => [...p, ...list])
      }
      finally {
        setLoad(false)
        cancelled.current = false
      }
    }

    next()
    const observer = new IntersectionObserver(entries => {
      if(entries.some((entry) => entry.isIntersecting)) next()
    })    

    if(sentinel.current) observer.observe(sentinel.current)

    return () => observer.disconnect()
  },[])

  return (
    <div>

      {load && <p>불러오는 중...</p>}
      {done && <p>마지막입니다</p>}
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div ref={sentinel} data-testid="sentinel" />
    </div>
  );
}
