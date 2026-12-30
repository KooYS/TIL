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
  const [response, setResponse] = useState({query:"", items : [] as string[]})
  const [list, setList] = useState<string>([])

  useEffect(() => {
    if(query.trim() === "") {
      setList([]) 
      return
    }
    let ignore = false
    const id = setTimeout(() => {
      search(query).then(res => {
        if(!ignore) setResponse({query, items : res})
        ignore = true
      })
    },300)

    return () => {
        ignore = false
        clearTimeout(id)
      }
  },[query, search])

  const items = response.query === query ? response.items : []
  
  return (
    <div>
      <input placeholder="검색" value={query} onChange={(event) => setQuery(event.target.value)} />
      <ul>{
        items.map(item => <li key={item}>{item}</li>)
      }</ul>
    </div>
  );
}
