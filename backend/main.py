from fastapi import FastAPI

from database import engine, Base
from models import User

from auth.login import router as login_router
from auth.register import router as register_router


app = FastAPI()

Base.metadata.create_all(bind=engine)

app.include_router(login_router)
app.include_router(register_router)


@app.get("/")
def root():
    return {"message": "Bildelagring API is running"}