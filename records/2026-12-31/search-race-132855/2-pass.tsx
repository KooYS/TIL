import { useState , useEffect} from "react";

const WORDS = ["react", "redux", "remix", "router", "rust", "ruby"];

// 서버 대신 쓰는 가짜 함수다. 0.4초 뒤에 검색어로 시작하는 단어를 돌려준다.
const defaultSearch = (query: string): Promise<string[]> =>
  new Promise((resolve) =>
    setTimeout(() => resolve(WORDS.filter((word) => word.startsWith(query))), 400)
  );

type Props = { search?: (query: string) => Promise<string[]> };
type ResultType = {query : string , items: string[]}
export default function App({ search = defaultSearch }: Props) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<ResultType>({query : "" , items : []})


  useEffect(() => {
    let ignore = false;

    if(query.trim() === "") return;

    const id = setTimeout(() => {
      search(query).then(items => {
        if(!ignore) setResult({query, items})
      })
    },300)

    return () => {
      ignore =true 
      clearTimeout(id)
    }
  },[query])


  const rows = result.query === query ? result.items : []
  return (
    <div>
      <input placeholder="검색" value={query} onChange={(event) => setQuery(event.target.value)} />
      <ul>
      {rows.map(row => <li key={row}>{row}</li>)}
      </ul>
    </div>
  );
}
