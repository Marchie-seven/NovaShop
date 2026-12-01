from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import defer

from config import *
from config.config import get_db
from crud.auth import register_user, login_user, get_user_info, update_usernames, update_passwords
from schemas.auth import User, Login, UserInfo, UserUpdate, PasswordUpdate
from utils.security import decode_access_token
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
security=HTTPBearer()
#用户注册
router = APIRouter(prefix="/api/auth", tags=["auth"])
@router.post("/register")
async def register(user:User,db: AsyncSession = Depends(get_db),):
    result = await register_user(user, db)
    return result
#用户登录
@router.post("/login")
async def login(login:Login,db: AsyncSession = Depends(get_db),):
    result = await login_user(login, db)
    return result
# 获取用户信息
@router.get("/me")
async def get_current_user(authorization: HTTPAuthorizationCredentials=Depends(security),db: AsyncSession = Depends(get_db),):
    token = authorization.credentials
    user_id = decode_access_token(token)
    if user_id is None:
        raise HTTPException(status_code=401, detail="无效的token")
    result = await get_user_info(user_id, db)
    if result is None:
        raise HTTPException(status_code=404, detail="用户不存在")
    results=UserInfo(**result.__dict__)
    return results

#修改用户信息
@router.put("/username")
async def update_username(data: UserUpdate,authorization: HTTPAuthorizationCredentials=Depends(security),db: AsyncSession = Depends(get_db),):
    token = authorization.credentials
    user_id = decode_access_token(token)
    if user_id is None:
        raise HTTPException(status_code=401, detail="无效的token")
    result = await update_usernames(data.username,user_id, db)
    if result is None:
        raise HTTPException(status_code=400, detail="用户名已存在")
    return {"message": "用户名更新成功"}

@router.put("/password")
async def update_password(data: PasswordUpdate,authorization: HTTPAuthorizationCredentials=Depends(security),db: AsyncSession = Depends(get_db),):
    token = authorization.credentials
    user_id = decode_access_token(token)
    if user_id is None:
        raise HTTPException(status_code=401, detail="无效的token")
    result = await update_passwords(data.old_password,data.new_password,user_id, db)
    if result == "用户不存在":
        raise HTTPException(status_code=404, detail="用户不存在")
    if result == "旧密码错误":
        raise HTTPException(status_code=400, detail="旧密码错误")
    if result == "新密码不能与旧密码相同":
        raise HTTPException(status_code=400, detail="新密码不能与旧密码相同")
    if result=="密码修改失败":
        raise HTTPException(status_code=500, detail="密码修改失败")
    return {"message": result}












