import {useState, useEffect} from "react"

export default function App() {

  const [time, setTime] = useState(0)
  const [isRun, setIsRun] = useState(false)
  const [raps, setRaps] = useState<number[]>([])
  useEffect(() => {
    if(!isRun) return
    const id = setInterval(() => {
      setTime(p => p+0.1)
    },100)
    return () => clearInterval(id)
  }, [isRun])

  const onRecord = () => {
    setRaps(p=>[...p,time.toFixed(1)])
  }
  const onReset = () => {
    setIsRun(false)
    setTime(0)
    setRaps([])
  }
  return (
    <div>
      <p data-testid="time">{time.toFixed(1)}</p>
      <button onClick={() => setIsRun(true)}>시작</button>
      <button onClick={() => setIsRun(false)}>정지</button>
      <button onClick={onRecord}>랩</button>
      <button onClick={onReset}>리셋</button>
      <ol>
      {
        raps.map(rap => <li key={rap}>{rap}</li>)
      }
      </ol>
    </div>
  );
}
