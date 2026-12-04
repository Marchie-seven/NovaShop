from pydantic import BaseModel

class Order(BaseModel):
    cart_item:list[int]
