from sqlalchemy import select,update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from model.users import User as UserModel
from schemas.auth import User, Login
from utils.security import hash_password, verify_password, create_access_token


async def register_user(user: User, db: AsyncSession):
    # 检查用户名是否存在
    existing_user = await db.execute(select(UserModel).where(UserModel.username == user.username))
    if existing_user.first() is not None:
        return {"message": "用户名已存在"}
    hashed_password =await hash_password(user.password)
    shop_user=UserModel(
        username=user.username,
        password_hash=hashed_password,
        email=user.email,
    )
    db.add(shop_user)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        if exc.orig.args[:1] == (1062,):
            existing_email = await db.scalar(select(UserModel.id).where(UserModel.email == user.email))
            if existing_email is not None:
                return {"message": "邮箱已存在"}
        raise
    await db.refresh(shop_user)
    return {"message": "注册成功"}
#用户登录
async def login_user(login: Login, db: AsyncSession):
    # 检查用户名是否存在
    existing_user = await db.execute(select(UserModel).where(UserModel.email == login.email))
    result = existing_user.scalars().first()
    if result is None:
        return {"message": "邮箱不存在"}
    # 检查密码是否正确
    if not await verify_password(login.password, result.password_hash):
        return {"message": "密码错误"}
    # 生成JWT token
    access_token = create_access_token(result.id)
    return {"message": "登录成功", "access_token": access_token, "token_type": "bearer"}

# 获取用户信息
async def get_user_info(user_id: int, db: AsyncSession):
    user = await db.execute(select(UserModel).where(UserModel.id == user_id))
    result = user.scalars().first()
    if result is None:
        return {"message": "用户不存在"}
    return result
#修改用户信息
async def update_usernames(news_username: str,user_id: int, db: AsyncSession):
    query=update(UserModel).where(UserModel.id == user_id).values(username=news_username)
    result=await db.execute(query)
    await db.commit()

    return result.rowcount>0

#修改用户密码
async def update_passwords(old_password: str, new_password: str, user_id: int, db: AsyncSession):
    user=await db.execute(select(UserModel).where(UserModel.id == user_id))
    users=user.scalars().first()
    if users is None:
        return "用户不存在"
    # 检查旧密码是否正确
    if not await verify_password(old_password, users.password_hash):
        return "旧密码错误"
    # 检查新密码是否与旧密码相同
    if new_password == old_password:
        return "新密码不能与旧密码相同"
    #对新密码进行哈希处理
    hashed_password =await hash_password(new_password)
    query=update(UserModel).where(UserModel.id == user_id).values(password_hash=hashed_password)
    result=await db.execute(query)
    await db.commit()
    return "密码修改成功" if result.rowcount>0 else "密码修改失败"















