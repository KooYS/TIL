import {useEffect, useState, useRef} from "react"

type Props = { fetchStatus: () => Promise<string> };

export default function App({ fetchStatus }: Props) {

  const [status,setStatus] = useState("대기 중")
  const [error, setError] = useState(false)
  const [start, setStart] = useState(true)
  const cancelled = useRef(false)


  useEffect(()=> {

    if(cancelled.current || !start) return
    let timer;
    async function poll () {
      try {
         if(cancelled.current || !start) return
          const result = await fetchStatus()
          setStatus(result)
          if(result === "done") {
            setStart(false)
          } else timer = setTimeout(poll, 2000)
          cancelled.current = true
      }
      catch {
         setError(true)
         setStart(false)
      }
    }
    poll()
    return () => {
      cancelled.current = true
      clearTimeout(timer)
    }
  },[start])

  const onRetry = () => {
    setError(false)
    setStart(true)
    cancelled.current = false
  }
  return (
    <div>
      <p data-testid="status">{status}</p>
      <button onClick={() => setStart(false)}>중지</button>
      {
        error && <>
          <p role="alert">오류가 발생했습니다</p>
          <button onClick={onRetry}>다시 시도</button>
        </>
      }
    </div>
  );
}
