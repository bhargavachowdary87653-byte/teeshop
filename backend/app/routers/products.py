from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import Product
from ..schemas import ProductCreate, ProductOut, ProductUpdate
from ..deps import require_admin
import json
import os


router = APIRouter()


@router.get("/", response_model=List[ProductOut])
def list_products(db: Session = Depends(get_db)):
    products = db.query(Product).all()
    return [serialize_product(p) for p in products]


@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    p = db.get(Product, product_id)
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    return serialize_product(p)


@router.post("/", response_model=ProductOut)
def create_product(payload: ProductCreate, db: Session = Depends(get_db), _: None = Depends(require_admin)):
    p = Product(
        name=payload.name,
        price=payload.price,
        image=payload.image,
        category=payload.category,
        sizes=",".join(payload.sizes or []),
        colors=",".join(payload.colors or []),
        featured=payload.featured,
        stock=payload.stock,
        description=payload.description or "",
    )
    db.add(p)
    db.commit()
    db.refresh(p)
    return serialize_product(p)


@router.put("/{product_id}", response_model=ProductOut)
def update_product(product_id: int, payload: ProductUpdate, db: Session = Depends(get_db), _: None = Depends(require_admin)):
    p = db.get(Product, product_id)
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    p.name = payload.name
    p.price = payload.price
    p.image = payload.image
    p.category = payload.category
    p.sizes = ",".join(payload.sizes or [])
    p.colors = ",".join(payload.colors or [])
    p.featured = payload.featured
    p.stock = payload.stock
    p.description = payload.description or ""
    db.commit()
    db.refresh(p)
    return serialize_product(p)


@router.delete("/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db), _: None = Depends(require_admin)):
    p = db.get(Product, product_id)
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(p)
    db.commit()
    return {"ok": True}


def serialize_product(p: Product) -> ProductOut:
    return ProductOut(
        id=p.id,
        name=p.name,
        price=p.price,
        image=p.image,
        category=p.category,
        sizes=(p.sizes.split(",") if p.sizes else []),
        colors=(p.colors.split(",") if p.colors else []),
        featured=p.featured,
        stock=p.stock,
        description=p.description or "",
    )


@router.post("/import-sample")
def import_sample_products(db: Session = Depends(get_db), _: None = Depends(require_admin)):
    # sample file is placed at backend/app/sample_products.json
    sample_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "sample_products.json"))
    if not os.path.exists(sample_path):
        raise HTTPException(status_code=404, detail="sample_products.json not found")
    with open(sample_path, "r") as f:
        data = json.load(f)
    created = 0
    for item in data:
        exists = db.query(Product).filter(Product.name == item.get("name")).first()
        if exists:
            continue
        p = Product(
            name=item.get("name"),
            price=item.get("price", 0.0),
            image=item.get("image"),
            category=item.get("category"),
            sizes=",".join(item.get("sizes", [])),
            colors=",".join(item.get("colors", [])),
            featured=bool(item.get("featured", False)),
            stock=int(item.get("stock", 0)),
            description=item.get("description", ""),
        )
        db.add(p)
        created += 1
    db.commit()
    return {"ok": True, "created": created}


