from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select, insert, update, delete, func
from sqlalchemy.ext.asyncio import AsyncSession
import uuid
from model import CartItem, Product,Order as Orders,OrderItem
from schemas.orders import Order


async def _get_locked_product(db: AsyncSession, product_id: int):
    stmt = (
        select(Product).where(Product.id == product_id)
        .with_for_update().execution_options(populate_existing=True)
    )
    product = (await db.execute(stmt)).scalar_one_or_none()
    if product is None:
        raise HTTPException(status_code=404, detail="未找到商品")
    return product


#添加订单
async def add_order(db: AsyncSession, user_id: int, order: Order):
    cart_ids = sorted(set(order.cart_item))
    if not cart_ids:
        raise HTTPException(status_code=404,detail="未找到购物车商品")
    cart_items = []
    # 按主键逐条加锁，防止重叠的购物车记录被同时结算。
    for cart_id in cart_ids:
        stmt = (
            select(CartItem).where(CartItem.id == cart_id, CartItem.user_id == user_id)
            .with_for_update().execution_options(populate_existing=True)
        )
        cart_item = (await db.execute(stmt)).scalar_one_or_none()
        if cart_item is None:
            raise HTTPException(status_code=404, detail="未找到购物车商品")
        cart_items.append(cart_item)

    items=[]
    total_price=Decimal("0")
    # 下单与取消都按商品主键升序加锁。
    for item in sorted(cart_items, key=lambda item: item.product_id):
        product = await _get_locked_product(db, item.product_id)
        if item.quantity > product.stock:
            raise HTTPException(status_code=400,detail="商品库存不足")
        product.stock -= item.quantity
        await db.flush()
        total_price+=Decimal(product.price)*Decimal(item.quantity)
        items.append(
            {
                "product_id":item.product_id,
                "product_name":product.name,
                "unit_price":product.price,
                "quantity":item.quantity,
            }
        )
    orders=Orders(
        user_id=user_id,
        total_amount=total_price,
        order_no=uuid.uuid4().hex,
    )
    db.add(orders)
    await db.flush()
    for item in items:
        orders_item=OrderItem(
            order_id=orders.id,
            product_id=item["product_id"],
            product_name=item["product_name"],
            unit_price=item["unit_price"],
            quantity=item["quantity"],
        )
        db.add(orders_item)
    await db.flush()
    for cart in cart_items:
        await db.delete(cart)
    await db.flush()
    await db.commit()
    return orders
#获取订单列表
async def get_cart(db: AsyncSession, user_id: int,skip:int=0,limit:int=10):
    stmt=select(Orders).where(Orders.user_id == user_id).order_by(Orders.id.desc()).offset(skip).limit(limit)
    orders=await db.execute(stmt)
    orders=orders.scalars().all()
    total=await db.execute(select(func.count(Orders.id)).where(Orders.user_id == user_id))
    total=total.scalars().first()
    return orders,total

#获取订单详情
async def get_orders_item(db: AsyncSession, user_id: int,order_id: int,lock:bool=False):
    stmt=select(Orders).where(Orders.id == order_id,Orders.user_id == user_id)
    if lock:
        stmt=stmt.with_for_update().execution_options(populate_existing=True)
    orders=await db.execute(stmt)
    orders=orders.scalars().first()
    if not orders:
        raise HTTPException(status_code=404,detail="未找到订单")
    return orders

#获取商品详情
async def get_product_list(db: AsyncSession, user_id: int,order_id: int):
    await get_orders_item(db,user_id,order_id)
    stmt=select(OrderItem).where(OrderItem.order_id == order_id)
    orders=await db.execute(stmt)
    orders=orders.scalars().all()
    return orders

#取消订单
async def cancel_orders(db: AsyncSession, user_id: int,order_id: int):
    order = await get_orders_item(db,user_id,order_id,lock=True)
    if order.status != "pending":
        raise HTTPException(status_code=400,detail="订单状态错误")
    items = await get_product_list(db,user_id,order_id)
    for item in sorted(items, key=lambda item: item.product_id):
        product = await _get_locked_product(db, item.product_id)
        product.stock += item.quantity
        await db.flush()
    order.status = "cancelled"
    await db.flush()
    await db.commit()
    return order















