from sqlalchemy.orm import Session
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from model import Product, CartItem

async def get_cart_items(db: AsyncSession, user_id: int):
    stmt=(select(CartItem,Product).join(Product,CartItem.product_id==Product.id)
          .where(CartItem.user_id==user_id))
    result=await db.execute(stmt)
    products=result.all()
    return products

#添加购物车
async def add_cart_item(db: AsyncSession, user_id: int, product_id: int, quantity: int):
    #检查购物车中是否已存在该商品
    stmt=(select(CartItem).where(CartItem.user_id==user_id,CartItem.product_id==product_id))
    result=await db.execute(stmt)
    cart_item=result.scalars().first()
    result=await db.execute(select(Product).where(Product.id==product_id))
    product=result.scalars().first()
    if product is None or quantity<=0:
        return None
    if cart_item is not None:
        if cart_item.quantity + quantity > product.stock:
            return None
        cart_item.quantity += quantity
    else:
        if quantity>product.stock:
            return None
        cart_item=CartItem(user_id=user_id,product_id=product_id,quantity=quantity)
        db.add(cart_item)
    await db.commit()
    await db.refresh(cart_item)
    return cart_item







