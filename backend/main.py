import uuid
from io import BytesIO
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from PIL import Image

TYPES = {"image/png": "png", "image/jpeg": "jpg"}
MAX_SIZE = 5 * 1024 * 1024  # 5 мб

# оригиналы и миниатюры лежат в разных папках
STATIC = Path(__file__).parent / "static"
ORIGINALS = STATIC / "originals"
THUMBS = STATIC / "thumbnails"
ORIGINALS.mkdir(parents=True, exist_ok=True)
THUMBS.mkdir(parents=True, exist_ok=True)

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


app.mount("/static", StaticFiles(directory=STATIC), name="static")


@app.post("/upload")
async def upload(request: Request, file: UploadFile):
    # размер
    if file.content_type not in TYPES:
        raise HTTPException(400, "Можно загружать только PNG или JPEG")

    data = await file.read()
    if len(data) > MAX_SIZE:
        raise HTTPException(400, "Файл больше 5 МБ")

    try:
        img = Image.open(BytesIO(data))
        img.load()
    except Exception:
        raise HTTPException(400, "Файл повреждён или это не картинка")

    name = f"{uuid.uuid4().hex}.{TYPES[file.content_type]}"
    (ORIGINALS / name).write_bytes(data)

    # пропорции
    img.thumbnail((200, 200))
    img.save(THUMBS / name)

    # полные url
    return {
        "original_url": str(request.url_for("static", path=f"originals/{name}")),
        "thumbnail_url": str(request.url_for("static", path=f"thumbnails/{name}")),
    }
### uvicorn main:app --reload