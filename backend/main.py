from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base
from models import User

from auth.register import router as register_router
from auth.logout import router as logout_router
from auth.login import router as login_router


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(login_router)
app.include_router(register_router)
app.include_router(logout_router)


@app.get("/")
def root():
    return {"message": "Bildelagring API is running"}