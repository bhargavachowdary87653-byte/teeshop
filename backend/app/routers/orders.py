from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import Order, OrderItem, User
from ..schemas import OrderCreate, OrderOut
from ..deps import get_current_user, require_admin, get_current_user_optional


router = APIRouter()


@router.post("/", response_model=OrderOut)
def create_order(
    payload: OrderCreate,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user_optional),
):
    # For demo, user is optional (guest checkout). If not provided, we still store email from shippingInfo.
    shipping = payload.shippingInfo
    payment = payload.paymentInfo
    order = Order(
        user_id=user.id if user else None,
        email=shipping.email,
        shipping_first_name=shipping.firstName,
        shipping_last_name=shipping.lastName,
        shipping_phone=shipping.phone,
        shipping_address=shipping.address,
        shipping_city=shipping.city,
        shipping_state=shipping.state,
        shipping_zip=shipping.zipCode,
        shipping_country=shipping.country,
        payment_card_last4=payment.cardNumber[-4:],
        payment_cardholder=payment.cardholderName,
        subtotal=payload.subtotal,
        shipping=payload.shipping,
        tax=payload.tax,
        total=payload.total,
        status="confirmed",
    )
    db.add(order)
    db.flush()
    for item in payload.items:
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=item.product_id,
                name=item.name,
                price=item.price,
                image=item.image,
                size=item.size,
                color=item.color,
                quantity=item.quantity,
            )
        )
    db.commit()
    db.refresh(order)
    return serialize_order(order)


@router.get("/me", response_model=List[OrderOut])
def list_my_orders(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    orders = db.query(Order).filter(Order.email == user.email).order_by(Order.created_at.desc()).all()
    return [serialize_order(o) for o in orders]


@router.get("/{order_id}", response_model=OrderOut)
def get_order(order_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    order = db.get(Order, order_id)
    if not order or (user.role != "admin" and order.email != user.email):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return serialize_order(order)


@router.get("/admin/all", response_model=List[OrderOut])
def list_all_orders(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    orders = db.query(Order).order_by(Order.created_at.desc()).all()
    return [serialize_order(o) for o in orders]


def serialize_order(order: Order) -> OrderOut:
    return OrderOut(
        id=order.id,
        items=[
            {
                "id": i.id,
                "name": i.name,
                "price": i.price,
                "image": i.image,
                "size": i.size,
                "color": i.color,
                "quantity": i.quantity,
                "product_id": i.product_id,
            }
            for i in order.items
        ],
        shippingInfo={
            "firstName": order.shipping_first_name,
            "lastName": order.shipping_last_name,
            "email": order.email,
            "phone": order.shipping_phone,
            "address": order.shipping_address,
            "city": order.shipping_city,
            "state": order.shipping_state,
            "zipCode": order.shipping_zip,
            "country": order.shipping_country,
        },
        subtotal=order.subtotal,
        shipping=order.shipping,
        tax=order.tax,
        total=order.total,
        status=order.status,
        createdAt=order.created_at,
    )


