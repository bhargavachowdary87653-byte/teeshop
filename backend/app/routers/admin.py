from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Order
from ..deps import require_admin


router = APIRouter()


@router.get("/stats")
def get_stats(db: Session = Depends(get_db), _: None = Depends(require_admin)):
    orders = db.query(Order).all()
    total_revenue = sum(o.total for o in orders)
    total_orders = len(orders)
    status_counts = {}
    for o in orders:
        status_counts[o.status] = status_counts.get(o.status, 0) + 1
    recent_orders = [
        {
            "id": o.id,
            "total": o.total,
            "status": o.status,
            "createdAt": o.created_at,
            "shippingInfo": {
                "firstName": o.shipping_first_name,
                "lastName": o.shipping_last_name,
            },
        }
        for o in sorted(orders, key=lambda x: x.created_at, reverse=True)[:10]
    ]
    return {
        "totalRevenue": total_revenue,
        "totalOrders": total_orders,
        "statusCounts": status_counts,
        "recentOrders": recent_orders,
    }


@router.patch("/orders/{order_id}/status")
def update_order_status(order_id: int, status_value: str, db: Session = Depends(get_db), _: None = Depends(require_admin)):
    order = db.get(Order, order_id)
    if not order:
        return {"ok": False}
    order.status = status_value
    db.commit()
    return {"ok": True}


