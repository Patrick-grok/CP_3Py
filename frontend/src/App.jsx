import { useState } from "react"
import axios from "axios"

const API = "http://localhost:8000/upload"

export default function App() {
    const [file, setFile] = useState(null)
    const [preview, setPreview] = useState("")
    const [progress, setProgress] = useState(0)
    const [result, setResult] = useState(null)
    const [error, setError] = useState("")

    // выбор файла и предпросмотр до отправки
    const onChange = (e) => {
        const f = e.target.files[0]
        if (preview) URL.revokeObjectURL(preview)
        setFile(f || null)
        setPreview(f ? URL.createObjectURL(f) : "")
        setProgress(0)
        setResult(null)
        setError("")
    }

    // отправка кк formdata
    const onUpload = async () => {
        const form = new FormData()
        form.append("file", file)
        setError("")
        setResult(null)

        try {
            const res = await axios.post(API, form, {
                onUploadProgress: (e) => setProgress(Math.round((e.loaded * 100) / e.total)),
            })
            setResult(res.data)
        } catch (err) {
            setProgress(0)
            setError(err.response?.data?.detail || "Сервер недоступен")
        }
    }

    return (
        <div style={{ maxWidth: 500, margin: "40px auto", fontFamily: "Arial" }}>
            <h1>Загрузка изображения</h1>

            <input type="file" accept="image/png, image/jpeg" onChange={onChange} />

            {preview && (
                <div>
                    <h3>Предпросмотр</h3>
                    <img src={preview} alt="предпросмотр" style={{ maxWidth: "100%", maxHeight: 300 }} />
                </div>
            )}

            <p>
                <button onClick={onUpload} disabled={!file}>Отправить</button>
            </p>

            {progress > 0 && (
                <p>
                    <progress value={progress} max={100} /> {progress}%
                </p>
            )}

            {error && <p style={{ color: "red" }}>{error}</p>}

            {result && (
                <div>
                    <h3>Миниатюра с сервера</h3>
                    <img src={result.thumbnail_url} alt="миниатюра" />
                    <p>
                        <a href={result.original_url} target="_blank">Открыть оригинал</a>
                    </p>
                </div>
            )}
        </div>
    )
}
