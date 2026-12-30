import {useState, useRef, useEffect} from "react"

type Props = { seconds?: number };
type Status = "ready" | "end" | "stop" | "go" | "reset"
export default function App({ seconds = 10 }: Props) {

  const timeRef = useRef(null)
  const [sec , setSec] = useState(seconds)
  const [status, setStatus] = useState("ready")
  
  useEffect(() => {
      if(timeRef.current ) return;

      if(status == "go")
      timeRef.current = setInterval(() => {
        setSec(p=> p-1)
      },1000)  


    return () => {
      clearInterval(timeRef.current)
      timeRef.current = null
    }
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
      <button onClick={() => setStatus("reset")}>리셋</button>
    </div>
  );
}
