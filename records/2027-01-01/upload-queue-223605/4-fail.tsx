import {useState,useEffect} from "react"

type Props = {
  files: string[];
  upload: (name: string, onProgress: (percent: number) => void) => Promise<void>;
};


type File = {
  name: string
  status : string
}

export default function App({ files, upload }: Props) {
  const [fileList,setFileList] = useState<File[]>(() => files.map(file => ({name: file, status: "대기"})))
  const [uploadList,setUploadList] = useState<string[]>([])
  const [start, setStart] = useState(false)
  

  useEffect(()=> {
    if(uploadList.length === 0) return;
      for(const file of uploadList)
      {
          upload(file, (percent) => {
            setFileList(prev => prev.map(p => p.name !== file ? p : {name : file, status : percent === 100 ? "성공" : `${percent}%`}))
          }).catch(() => {
            setFileList(prev => prev.map(p => p.name !== file ? p : {name : file, status : '실패'}))
          })
      }
  },[uploadList])

  useEffect(()=> {
    const contains = fileList.filter(file => uploadList.includes(file.name))
    if(uploadList.length > 0 && start && contains.every((file) => file.status === "성공" || file.status === "실패")){
     
      setUploadList(fileList.filter((file) => file.status !== "실패" && file.status !== "성공").slice(0,2).map(file => file.name))
    }
  },[fileList])

  useEffect(()=> {
    if(start)
    setUploadList(files.slice(0,2))
  },[start])

  const done = fileList.every((file) => file.status === "성공" || file.status === "실패")
  return (
    <div>
      <button disabled={start} onClick={() => setStart(true)}>업로드 시작</button>
      <ul>
        {fileList.map((file) => (
          <li key={file.name}>{`${file.name}: ${file.status}`}</li>
        ))}
      </ul>
      {done && <p>모두 끝났습니다.</p>}
    </div>
  );
}
