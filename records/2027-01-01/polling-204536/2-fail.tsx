import {useState, useEffect} from "react"

type Props = { fetchStatus: () => Promise<string> };

export default function App({ fetchStatus }: Props) {

  const [running, setRunning] = useState(false)
  const [error, setError] = useState(false)
  const [status , setStatus] = useState("대기 중")

  useEffect(() => {

    if(!running) return;
    let timer;
    let cancelled = false

    async function poll () {
      try{
        const result = await fetchStatus()
        if(cancelled) return;
        setStatus(result)
        if(result === 'done'){
          setRunning(false)
        }
        else
          timer = setTimeout(poll, 2000)
      }
      catch {
          setRunning(false)
          setError(true)
      }
        
    }

    poll()

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
    
  },[running, fetchStatus])


  const retry = () => {
    setError(false)
    setRunning(true)
  }
  return (
    <div>
      <p data-testid="status">{status}</p>
      <button onClick={() => setRunning(false)}>중지</button>
      {
        error && <>
          <p role="alert">오류가 발생했습니다</p>
          <button onClick={retry} >다시 시도</button>
        </>
      }
    </div>
  );
}
