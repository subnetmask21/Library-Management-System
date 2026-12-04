from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path

app = FastAPI()

BaseDir = Path(__file__).resolve().parent.parent

LogInDir = BaseDir/ "frontend" / "login"

app.mount(
    "/static",
    StaticFiles(directory=LogInDir),
    name = "static"
)

@app.get("/")
async def login():
    return FileResponse(LogInDir/ "index.html")

