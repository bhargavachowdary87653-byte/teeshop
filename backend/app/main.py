from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from .database import Base, engine, SessionLocal
from .models import User, Product
from .security import get_password_hasher
from .routers import auth as auth_router
from .routers import products as products_router
from .routers import orders as orders_router
from .routers import admin as admin_router
from .routers import uploads as uploads_router
from .routers import email_auth as email_auth_router
import os


def _get_env(key: str, default: str) -> str:
    return os.getenv(key, default)


app = FastAPI(title="TeeShop API", version="0.1.0")

# CORS
default_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
cors_origins = _get_env("CORS_ORIGINS", ",".join(default_origins)).split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in cors_origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Create tables
Base.metadata.create_all(bind=engine)


def seed_admin_and_products():
    db: Session = SessionLocal()
    try:
        # Seed admin
        admin_email = _get_env("ADMIN_EMAIL", "admin@teeshop.com")
        admin_password = _get_env("ADMIN_PASSWORD", "admin123")
        hasher = get_password_hasher()
        admin = db.query(User).filter(User.email == admin_email).first()
        if not admin:
            admin = User(
                email=admin_email,
                name="Admin User",
                password_hash=hasher.hash(admin_password),
                role="admin",
            )
            db.add(admin)
            db.commit()

        # Seed some products if none
        existing_count = db.query(Product).count()
        if existing_count == 0:
            sample_products = [
                Product(
                    name="blueorng Logo Tee",
                    price=24.99,
                    image="/blueorng-logo-tee.png",
                    category="Signature",
                    sizes="S,M,L,XL",
                    colors="White,Navy Blue,Orange",
                    featured=True,
                    stock=100,
                    description="Signature logo tee with our iconic blue and orange branding",
                ),
                Product(
                    name="Geometric Pattern Tee",
                    price=27.99,
                    image="/blueorng-geometric-tee.png",
                    category="Artistic",
                    sizes="S,M,L,XL",
                    colors="White,Light Blue,Orange",
                    featured=True,
                    stock=50,
                    description="Modern geometric patterns in blue and orange tones",
                ),
                Product(
                    name="Minimal blueorng Tee",
                    price=22.99,
                    image="/blueorng-minimal-tee.png",
                    category="Minimal",
                    sizes="S,M,L,XL,XXL",
                    colors="White,Navy,Light Gray",
                    featured=False,
                    stock=80,
                    description="Clean minimal design for everyday wear",
                ),
                Product(
                    name="Urban Street Tee",
                    price=26.99,
                    image="/blueorng-urban-tee.png",
                    category="Urban",
                    sizes="S,M,L,XL",
                    colors="Black,White,Gray",
                    featured=True,
                    stock=60,
                    description="Urban street style with contemporary graphics",
                ),
                Product(
                    name="Vintage blueorng Tee",
                    price=29.99,
                    image="/blueorng-vintage-tee.png",
                    category="Vintage",
                    sizes="S,M,L,XL,XXL",
                    colors="Rust,Cream,Navy",
                    featured=False,
                    stock=40,
                    description="Retro-inspired design with vintage color palette",
                ),
                Product(
                    name="Artistic Expression Tee",
                    price=31.99,
                    image="/blueorng-artistic-tee.png",
                    category="Artistic",
                    sizes="S,M,L,XL",
                    colors="White,Blue,Orange,Black",
                    featured=True,
                    stock=35,
                    description="Bold artistic expression in wearable form",
                ),
            ]
            db.add_all(sample_products)
            db.commit()
    finally:
        db.close()


@app.on_event("startup")
def on_startup():
    seed_admin_and_products()


# Routers
app.include_router(auth_router.router, prefix="/auth", tags=["auth"])
app.include_router(email_auth_router.router, prefix="/email-auth", tags=["email-auth"])
app.include_router(products_router.router, prefix="/products", tags=["products"])
app.include_router(orders_router.router, prefix="/orders", tags=["orders"])
app.include_router(admin_router.router, prefix="/admin", tags=["admin"])
app.include_router(uploads_router.router, prefix="/uploads", tags=["uploads"])

# Static files for uploaded images
import os as _os
_uploads_dir = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), "uploads"))
_os.makedirs(_uploads_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=_uploads_dir), name="uploads")


@app.get("/")
def root():
    return {"status": "ok", "service": "teeshop-api"}


