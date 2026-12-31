import { useState, useEffect } from "react"

const COLORS = [
  {title : "빨강" , time : 3000},
  {title : "초록" , time : 2000},
  {title : "노랑" , time : 1000},
]

export default function App() {

  const [index, setIndex] = useState(0)

  useEffect(()=>{
    const id = setInterval(() => {
      setIndex(p => (p+1) % COLORS.length)
    },COLORS[index].time)

    return () => clearInterval(id)
  },[index])
  
  return (
    <div>
      <div data-testid="light">{COLORS[index].title}</div>
    </div>
  );
}
