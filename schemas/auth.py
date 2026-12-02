from pydantic import EmailStr,ConfigDict
from pydantic import BaseModel
class User(BaseModel):
    username: str
    email: EmailStr
    password: str
class Login(BaseModel):
    username: str
    password: str
    email: EmailStr

class UserInfo(BaseModel):
    username: str
    email: EmailStr


class UserUpdate(BaseModel):
    username: str
class PasswordUpdate(BaseModel):
    old_password: str
    new_password: str



