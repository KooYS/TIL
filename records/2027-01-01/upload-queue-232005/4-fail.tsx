import {useState, useEffect} from "react"

type Props = {
  files: string[];
  upload: (name: string, onProgress: (percent: number) => void) => Promise<void>;
};


type Status = "대기" | "완료" | number | "실패"

export default function App({ files, upload }: Props) {

  const [statuses, setStatuses] = useState<Record<string,string>>({})
  const [start, setStart] = useState(false)

  const setStatus = (name: string, status : Status) => {
    setStatuses(prev => ({...prev, [name] : status}))
  }



  useEffect(() => {

    if(!start) return;
    
    let next = 0
    async function worker () {
      while(next < files.length){
        const name = files[next++]
        setStatus(name, 0)
        try {
          await upload(name, (percent) => {
            setStatus(name, percent)
          })
            setStatus(name, '완료')
        }
        catch {
            setStatus(name, '실패')
        }
      }
    }

    worker()
    worker()
    
  },[start])



  const status = (name : string) => typeof statuses[name] === 'number' ? `${statuses[name]}%` : statuses[name]
  const done = files.every(name => statuses[name] === '성공' || statuses[name] === '실패')
  return (
    <div>
      <button disabled={start} onClick={() => setStart(true)} >업로드 시작</button>
      <ul>
        {files.map((name) => (
          <li key={name}>{name + ": " + (status(name) || "대기")}</li>
        ))}
      {done && <li>모두 끝났습니다.</li>}
      </ul>
    </div>
  );
}
