from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.testing.plugin.plugin_base import post

from config import config
from config.config import AsyncSession, get_db
from crud.order import add_order, get_cart, get_orders_item, get_product_list, cancel_orders
from schemas import orders
from utils.security import decode_access_token
router=APIRouter(prefix="/api/orders", tags=["orders"])
security=HTTPBearer()

@router.post("/",)
async def add_orders(
        cart_item:orders.Order,
        authorization:HTTPAuthorizationCredentials=Depends(security),
        db:AsyncSession=Depends(get_db)
):
    token=authorization.credentials
    user_id=decode_access_token(token)
    if user_id is None:
        raise HTTPException(status_code=401,detail="Invalid token")
    orders=await add_order( db,user_id,cart_item)
    return orders
#获取订单列表
@router.get("/",)
async def get_orders(
        authorization:HTTPAuthorizationCredentials=Depends(security),
        page:int=1,
        page_size:int=10,
        db:AsyncSession=Depends(get_db)
):
    token=authorization.credentials
    user_id=decode_access_token(token)
    if user_id is None:
        raise HTTPException(status_code=401,detail="Invalid token")
    skip=(page-1)*page_size
    orders,total=await get_cart(db,user_id,skip,page_size)
    return {
        "items":orders,
        "total":total,
        "page":page,
        "page_size":page_size,
    }

#获取订单详情
@router.get("/{id}",)
async def get_order(
        id: int,
        authorization:HTTPAuthorizationCredentials=Depends(security),
        db:AsyncSession=Depends(get_db)
):
    token=authorization.credentials
    user_id=decode_access_token(token)
    if user_id is None:
        raise HTTPException(status_code=401,detail="Invalid token")
    orders=await get_orders_item(db,user_id,id)
    return orders

#获取商品详情
@router.get("/{id}/items",)
async def get_items(
        id: int,
        authorization:HTTPAuthorizationCredentials=Depends(security),
        db:AsyncSession=Depends(get_db)
):
    token=authorization.credentials
    user_id=decode_access_token(token)
    if user_id is None:
        raise HTTPException(status_code=401,detail="Invalid token")
    orders=await get_product_list(db,user_id,id)
    return orders

#取消订单
@router.post("/{id}/cancel")
async def cancel_order(
        id: int,
        authorization:HTTPAuthorizationCredentials=Depends(security),
        db:AsyncSession=Depends(get_db)
):
    token=authorization.credentials
    user_id=decode_access_token(token)
    if user_id is None:
        raise HTTPException(status_code=401,detail="Invalid token")
    await cancel_orders(db,user_id,id)
    return {"message":"订单取消成功"}






































