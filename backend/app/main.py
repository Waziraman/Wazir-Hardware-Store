from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.security import get_current_user
from app.routers.auth import router as auth_router
from app.routers.inventory import router as inventory_router
from app.routers.resources import router as resources_router
from app.routers.store import router as store_router

app = FastAPI(
    title=settings.app_name,
    description="Inventory and operations management for Wazir Hardware Store.",
    version="1.0.0",
)
app.include_router(auth_router)
app.include_router(store_router, tags=["public store"])
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(resources_router, tags=["resources"], dependencies=[Depends(get_current_user)])
app.include_router(inventory_router, tags=["inventory"], dependencies=[Depends(get_current_user)])


@app.get("/api/health", tags=["health"])
def health() -> dict[str, str]:
    return {"status": "ok"}
