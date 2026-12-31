import { useState } from "react"
 
type Props = {
  toggleLike: (nextLiked: boolean) => Promise<void>;
  initialLiked?: boolean;
  initialCount?: number;
};

export default function App({ toggleLike, initialLiked = false, initialCount = 0 }: Props) {

  const [liked, setLiked] = useState(initialLiked)
  const [count, setCount] = useState(initialCount)
  const [isRun , setIsRun] = useState(false)
  
  const onToggle = () => {

    let prevCount = count
    let prevLiked = liked
    setIsRun(true)
    let delta = !liked ? 1 : -1
    setCount(p => p+delta)
    toggleLike(!liked).then((res) => {
        setIsRun(false)
        setLiked(p => !p)
        
    }).catch(() => {
        setIsRun(false)
        setLiked(p => prevLiked)
        setCount(p => prevCount)
    })
  }
  
  return (
    <div>
      <button disabled={isRun} onClick={onToggle} >{liked ? "좋아요 취소" : "좋아요"}</button>
      <span data-testid="count">{count}</span>
    </div>
  );
}
