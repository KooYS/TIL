import { useState, useEffect , useRef } from "react"


export default function App() {


  const [time , setTime] = useState(0)
  const [raps, setRaps] = useState<number[]>([])
  const [isRun , setIsRun] = useState(false)
  const renderTime = (Math.floor(time / 100) / 10).toFixed(1)
  const startDtRef = useRef(0)

  const onRecord = () => {
    setRaps(p => [...p, renderTime])
  }
  const onReset = () => {
    setTime(0)
    setIsRun(false)
    setRaps([])
  }

  useEffect(() => {
    if(!isRun) return;
    const id = setInterval(() => {
      const sec = new Date().getTime() - startDtRef.current
      setTime(p=> p + sec)
    }, 100)
    return () => clearInterval(id)
  }, [isRun])

    startDtRef.current = new Date().getTime()
  

  return (
    <div>
      <p data-testid="time">{renderTime}</p>
      <button onClick={() => setIsRun(true)}>시작</button>
      <button onClick={() => setIsRun(false)}>정지</button>
      <button onClick={onRecord}>랩</button>
      <button onClick={onReset}>리셋</button>
      <ol>
      {
        raps.map((rap,index) => <li key={index}>{rap}</li>)
      }
      </ol>
    </div>
  );
}
