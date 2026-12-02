from fastapi import Depends, HTTPException, status, APIRouter
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.sql import crud

from config.config import AsyncSession, get_db
from crud.cart import get_cart_items, add_cart_item
from schemas.cart import Cart, CartAdd
from schemas.products import Products
from utils.security import decode_access_token

security=HTTPBearer()

router = APIRouter(prefix="/api/cart", tags=["cart"])

@router.get("/items")
async def get_items(authorization: HTTPAuthorizationCredentials=Depends(security), db: AsyncSession=Depends(get_db)):
    token=authorization.credentials
    user_id = decode_access_token(token)
    if user_id is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="未授权")
    cart_items = await get_cart_items(db,user_id)
    cart=[Cart(id=item.id,
               quantity=item.quantity,
               product=Products.model_validate(product))for item,product in cart_items
               ]
    return cart

#添加购物车
@router.post("/items")
async def add_item_to_cart(item: CartAdd, authorization: HTTPAuthorizationCredentials=Depends(security), db: AsyncSession=Depends(get_db)):
    token=authorization.credentials
    user_id = decode_access_token(token)
    if user_id is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="未授权")
    cart_item=await add_cart_item(db,user_id,item.product_id,item.quantity)
    if cart_item is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="添加购物车失败")
    return {"message": "添加购物车成功"}














































