import uvicorn
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from backend import app as api_app

app = FastAPI()

app.mount("/api", api_app)
app.mount("/", StaticFiles(directory="static", html=True), name="static")

if __name__ == "__main__":
    uvicorn.run("run:app", host="0.0.0.0", port=8000, reload=True)
