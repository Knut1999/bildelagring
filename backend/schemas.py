from pydantic import BaseModel


class UserCreate(BaseModel):
    group_name: str
    password: str


class UserLogin(BaseModel):
    group_name: str
    password: str


class UserResponse(BaseModel):
    id: int
    group_name: str

    class Config:
        from_attributes = True