from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def home():
    return {"message": "SenSante est en ligne"}