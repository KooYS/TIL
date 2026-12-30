// [결과] 2차 15:31 · 실패 1개: React 경고·정리 누락이 없다
import {useState, useRef, useEffect} from "react"

type Props = { seconds?: number };
type Status = "ready" | "end" | "stop" | "go" | "reset"
export default function App({ seconds = 10 }: Props) {

  const timeRef = useRef(null)
  const [sec , setSec] = useState(seconds)
  const [status, setStatus] = useState("ready")
  
  // [문제] cleanup은 아직 없다.
  // └ 남은 실패의 원인.
  useEffect(() => {
      if(timeRef.current ) return;

      if(status == "go")
      timeRef.current = setInterval(() => {
        setSec(p=> p-1)
      },1000)  
  },[seconds, status])


  useEffect(()=> {
    if(sec === 0) {
      setStatus("end")
      clearInterval(timeRef.current)
      timeRef.current = null
    }

    if(status === 'stop') {
      clearInterval(timeRef.current)
      timeRef.current = null
    }
    if(status === 'reset') {
      clearInterval(timeRef.current)
      timeRef.current = null
      setSec(seconds)
    }
    
  },[sec, status])
  
  return (
    <div>
      <span data-testid="time">{sec}</span>
      {status === 'end' && <p>끝</p>}
      <button onClick={() => setStatus("go")}>시작</button>
      <button onClick={() => setStatus("stop")}>일시정지</button>
      {/* [수정] "ready"를 "reset"으로 고쳐 초기화 코드가 실행된다. */}
      {/* └ 원인을 바로 고쳤다. */}
      <button onClick={() => setStatus("reset")}>리셋</button>
    </div>
  );
}
