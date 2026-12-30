// [결과] 3차 15:52 · 통과
import {useState, useRef, useEffect} from "react"

type Props = { seconds?: number };
type Status = "ready" | "end" | "stop" | "go" | "reset"
export default function App({ seconds = 10 }: Props) {

  const timeRef = useRef(null)
  const [sec , setSec] = useState(seconds)
  const [status, setStatus] = useState("ready")
  
  useEffect(() => {
      // [비효율] cleanup이 생겨서 이 조건은 없어도 된다.
      // └ 시작을 여러 번 눌러도 status가 그대로라 effect가 다시 돌지 않는다.
      if(timeRef.current ) return;

      if(status == "go")
      timeRef.current = setInterval(() => {
        setSec(p=> p-1)
      },1000)  


    // [수정] cleanup을 넣어 일시정지, 끝, 리셋, 언마운트가 모두 여기서 정리된다.
    // └ 원인을 바로 고쳤다.
    return () => {
      clearInterval(timeRef.current)
      timeRef.current = null
    }
  },[seconds, status])


  useEffect(()=> {
    if(sec === 0) {
      // [문제] 통과했지만 버그가 남았다.
      // └ 0초까지 간 뒤 리셋하면 숫자는 돌아오는데 "끝"이 그대로 보인다.
      setStatus("end")
      clearInterval(timeRef.current)
      timeRef.current = null
    }

    // [비효율] 이 effect의 clearInterval 세 곳은 이제 지워도 똑같이 동작한다.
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
