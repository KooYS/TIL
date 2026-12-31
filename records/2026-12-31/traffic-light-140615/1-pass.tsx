import { useState, useEffect} from "react"

export default function App() {

  const [state,setState] = useState([
    {color : "빨강", timer: 3000 },
    {color : "초록", timer: 2000 },
    {color : "노랑", timer: 1000 },
  ])

  const [current, setCurrent] = useState(0)


  useEffect(() => {

    const id = setTimeout(() => {
      let next =  current === 2 ? 0 : current+1
      setCurrent(next)
    },state[current].timer)


    return () => clearTimeout(id)
    
  },[current])
  return (
    <div>
      <div data-testid="light">{state[current].color}</div>
    </div>
  );
}
