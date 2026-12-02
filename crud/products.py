from sqlalchemy import select, update, func
from sqlalchemy.ext.asyncio import AsyncSession

from model import Category,Product



# 从数据库中获取所有分类
async def get_category(db: AsyncSession):
    stmt = select(Category)
    categories = await db.execute(stmt)
    return categories.scalars().all()

#获取商品分页列表
async def get_products_lists(db: AsyncSession,category_id: int|None=None,key_word: str|None=None, skip: int = 0, limit: int = 20):
    stmt = select(Product)
    if category_id is not None:
        stmt = stmt.where(Product.category_id == category_id)
    if key_word:
        stmt=stmt.where(Product.name.like(f"%{key_word}%"))
    products = await db.execute(stmt.order_by(Product.id).offset(skip).limit(limit))
    total=await db.execute(select(func.count()).select_from(stmt.subquery()))
    return products.scalars().all(),total.scalar()

#获取商品详情
async def get_products(db: AsyncSession,product_id: int):
    stmt = select(Product).where(Product.id == product_id)
    product = await db.execute(stmt)
    return product.scalars().first()


















