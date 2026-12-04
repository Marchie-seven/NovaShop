from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from config.config import AsyncSession, get_db
from crud.products import get_category, get_products_lists, get_products
from schemas.products import Category,Products,ProductPage


router = APIRouter(prefix="/api/products", tags=["products"])

@router.get("/categories")
async def get_categories(db: AsyncSession=Depends(get_db)):
    categories = await get_category(db)
    categories_dict = [Category.model_validate(item) for item in categories]
    return {"categories": categories_dict}

# 获取商品分页列表
@router.get("/")
async def get_products_list(category_id: int|None=None,key_word: str|None=None,
                            page: Annotated[int, Query(ge=1)] = 1,
                            page_size: Annotated[int, Query(ge=1)] = 20,
                            db: AsyncSession=Depends(get_db)):
    skip=(page-1)*page_size
    products,total_count=await get_products_lists(db,category_id,key_word,skip,page_size)
    product=[Products.model_validate(item) for item in products]
    products=ProductPage(items=product,total_count=total_count,page=page,page_size=page_size)
    return products

# 获取商品详情
@router.get("/{product_id}")
async def get_product(product_id: int, db: AsyncSession=Depends(get_db)):
    product=await get_products(db,product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="没有找到该商品详情")
    product=Products.model_validate(product)
    return product








