import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base
from models import User

from auth.register import router as register_router
from auth.logout import router as logout_router
from auth.login import router as login_router
from pics import router as pics_router

from auth.limiter import limiter
from slowapi.errors import RateLimitExceeded
from slowapi import _rate_limit_exceeded_handler

app = FastAPI()
cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://bildelagring.vercel.app",
        "https://knips.knutonsoyen.no",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(login_router)
app.include_router(register_router)
app.include_router(logout_router)
app.include_router(pics_router)


@app.get("/")
def root():
    return {"message": "Bildelagring API is running"}

#add limiter for login
app.state.limiter = limiter
app.add_exception_handler(
    RateLimitExceeded,
    _rate_limit_exceeded_handler
)