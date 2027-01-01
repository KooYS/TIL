import {useState,useEffect,useRef} from "react"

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
  const [start, setStart] = useState(false)
  const [uploadList,setUploadList] = useState<File[]>([])
  const currentIndex = useRef(0)
  
  useEffect(()=> {
    if(start){
      for(const index of [0,1])
        onUpload(files[index])
        currentIndex.current = 1
    }
  },[start])


  const onUpload = (file: string) => {
      if(!file) return;

    if(file){
      setFileList(prev => prev.map(p => p.name !== file ? p : {name : file, status : `0%`}))
    }
    upload(file, (percent) => {
      if(percent === 100){
        if(currentIndex.current < files.length){
          onUpload(files[++currentIndex.current])
        }
      }
            setFileList(prev => prev.map(p => p.name !== file ? p : {name : file, status : percent === 100 ? "성공" : `${percent}%`}))
          }).catch(() => {
           if(currentIndex.current < files.length)
            onUpload(files[++currentIndex.current])
            setFileList(prev => prev.map(p => p.name !== file ? p : {name : file, status : '실패'}))
          })
  }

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
