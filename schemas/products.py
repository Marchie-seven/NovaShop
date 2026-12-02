from pydantic import BaseModel,ConfigDict

class Category(BaseModel):
    name: str
    id: int
    model_config = ConfigDict(from_attributes=True)

class Products(BaseModel):
    name: str
    price: float
    category_id: int
    id: int
    image: str
    description: str
    stock: int
    model_config = ConfigDict(from_attributes=True)

class ProductPage(BaseModel):
    items: list[Products]
    total_count: int
    page: int
    page_size: int











