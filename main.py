from fastapi import FastAPI
from rouer.auth import router as auth_router
from rouer.products import router as products_router
from fastapi.middleware.cors import CORSMiddleware
from rouer.cart import router as cart_router
from rouer.orders import router as orders_router
app = FastAPI()


@app.get("/")
async def root():
    return {"message": "Hello World"}


@app.get("/hello/{name}")
async def say_hello(name: str):
    return {"message": f"Hello {name}"}
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],#允许的源，开发阶段允许所有，生产环境需要指定源
    allow_credentials=True,#允许携带cookie
    allow_methods=["*"],#允许的请求方法
    allow_headers=["*"],#允许的请求头
)
app.include_router(auth_router)
app.include_router(products_router)
app.include_router(cart_router)
app.include_router(orders_router)
