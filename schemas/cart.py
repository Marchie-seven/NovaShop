from pydantic import BaseModel,ConfigDict
from schemas.products import Products

class Cart(BaseModel):
    id: int
    quantity: int
    product: Products
    model_config = ConfigDict(from_attributes=True)

class CartAdd(BaseModel):
    quantity: int
    product_id: int

class CartUpdate(BaseModel):
    quantity: int



