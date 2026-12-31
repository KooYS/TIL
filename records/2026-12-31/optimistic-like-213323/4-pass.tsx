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
  const [isError, setIsError] = useState(false)
  const onToggle = () => {

    let prevCount = count
    let prevLiked = liked
    setIsRun(true)
    let delta = !liked ? 1 : -1
    setCount(p => p+delta)
    setLiked(p => !p)
    setIsError(false)

    
    toggleLike(!liked).then((res) => {
        setIsRun(false)
    }).catch(() => {
        setIsRun(false)
        setLiked(p => prevLiked)
        setCount(p => prevCount)
        setIsError(true)
    })
  }
  
  return (
    <div>
      <button disabled={isRun} onClick={onToggle} >{liked ? "좋아요 취소" : "좋아요"}</button>
      <span data-testid="count">{count}</span>
      {isError && <span role="alert">요청에 실패했습니다</span>}
    </div>
  );
}
