// [결과] 1차 15:12 · 실패 2개
// └ 리셋하면 처음 값으로 돌아가고 멈춘다
// └ React 경고·정리 누락이 없다
import {useState, useRef, useEffect} from "react"

type Props = { seconds?: number };
// [비효율] 상태가 다섯 개라 상태마다 처리 코드가 필요하다.
// └ 끝은 sec === 0으로 알 수 있고, 리셋은 한 번 하는 동작이다.
// └ running 하나면 된다.
type Status = "ready" | "end" | "stop" | "go" | "reset"
export default function App({ seconds = 10 }: Props) {

  // [문제] 타입이 null로 고정돼 interval id를 넣으면 타입 오류가 난다.
  // └ interval을 effect 안의 변수로 두면 ref가 필요 없다.
  const timeRef = useRef(null)
  const [sec , setSec] = useState(seconds)
  // [문제] Status 타입을 만들고 쓰지 않아 status가 그냥 string이 된다.
  // └ 오타를 내도 잡히지 않는다.
  // └ useState<Status>("ready")로 쓴다.
  const [status, setStatus] = useState("ready")
  
  // [문제] cleanup이 없다.
  // └ 화면에서 사라진 뒤에도 interval이 계속 돈다.
  // └ 두 번째 실패의 원인.
  useEffect(() => {
      if(timeRef.current ) return;

      if(status == "go")
      timeRef.current = setInterval(() => {
        // [좋음] 업데이터 함수를 써서 interval이 옛 sec를 기억하는 문제를 피했다.
        setSec(p=> p-1)
      },1000)  
  },[seconds, status])


  // [비효율] 버튼을 누르면 상태를 바꾸고, effect가 그 상태를 보고 다시 처리한다.
  // └ 리셋은 클릭 핸들러에서 바로 하면 된다.
  useEffect(()=> {
    if(sec === 0) {
      // [문제] sec로 계산할 수 있는 값을 상태로 또 저장한다.
      // └ 0초에서 리셋하면 이 줄이 "reset"을 "end"로 덮어써 "끝"이 남는다.
      // └ 테스트는 이 경우를 검사하지 않는다.
      setStatus("end")
      clearInterval(timeRef.current)
      timeRef.current = null
    }

    // [비효율] 같은 정리 코드가 세 번 나온다.
    // └ 위 effect에 cleanup이 있으면 세 곳 모두 필요 없다.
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
      {/* [문제] "reset"을 넣어야 초기화 코드가 실행된다. */}
      {/* └ "ready"는 처리하는 곳이 없어 숫자도 그대로고 타이머도 계속 돈다. */}
      {/* └ 첫 번째 실패의 원인. */}
      <button onClick={() => setStatus("ready")}>리셋</button>
    </div>
  );
}
