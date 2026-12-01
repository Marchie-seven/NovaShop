from datetime import timedelta, datetime,timezone

from passlib.context import CryptContext
import jwt
import os
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def hash_password(password: str):
    return pwd_context.hash(password)
async def verify_password(plain_password: str, hashed_password: str):
    return pwd_context.verify(plain_password, hashed_password)

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHMS = "HS256"
def create_access_token(user_id: int):
    data={
        "sub": str(user_id),
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    token = jwt.encode(data, SECRET_KEY, algorithm=ALGORITHMS)
    return token

def decode_access_token(token: str):
    try:
        data=jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHMS],
            options={"require":["exp","sub"]},
        )
        return int(data["sub"])
    except(jwt.InvalidTokenError,ValueError):
        return None






