import {useState, useEffect} from "react"

type Props = { seconds?: number };

export default function App({ seconds = 10 }: Props) {

  const [time, setTime] = useState(seconds)
  const [isRun, setIsRun] = useState(false)
  const done = time === 0
  const onReset = () => {
    setTime(seconds)
    setIsRun(false)
  }

  useEffect(() => {

    if(!isRun) return;

    const id = setInterval(()=>{
      setTime(p => Math.max(0,p-1) )
    },1000)

    return () => clearInterval(id)
  },[isRun])
  
  
  return (
    <div>
      {done && <p>끝</p>}
      <span data-testid="time">{time}</span>
      <button onClick={() => setIsRun(true)}>시작</button>
      <button onClick={() => setIsRun(false)}>일시정지</button>
      <button onClick={onReset}>리셋</button>
    </div>
  );
}
