import { useState , useRef , useEffect } from "react";

const WORDS = ["react", "redux", "remix", "router", "rust", "ruby"];

// 서버 대신 쓰는 가짜 함수다. 0.4초 뒤에 검색어로 시작하는 단어를 돌려준다.
const defaultSearch = (query: string): Promise<string[]> =>
  new Promise((resolve) =>
    setTimeout(() => resolve(WORDS.filter((word) => word.startsWith(query))), 400)
  );

type Props = { search?: (query: string) => Promise<string[]> };

export default function App({ search = defaultSearch }: Props) {
  const [query, setQuery] = useState("");
  const [list, setList] = useState<string>([])
  const lockRef = useRef(null)


  const onKeyDown = () => {
    if(!lockRef.current) return
    clearTimeout(lockRef.current)
    lockRef.current = null
  }
  const onKeyUp = () => {
    if(lockRef.current || query.trim() === "") {
      setList([])
      return;
    }
    lockRef.current = setTimeout(() => {
      search(query).then((res) => {
        setList(res)
      })
    },300)
  }

  useEffect(() => {
    
  },[])
  
  return (
    <div>
      <input placeholder="검색" onKeyDown={onKeyDown} onKeyUp={onKeyUp} value={query} onChange={(event) => setQuery(event.target.value)} />
      <ul>{
        list.map(item => <li key={item}>{item}</li>)
      }</ul>
    </div>
  );
}
