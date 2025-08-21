from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from ..database import get_db
from ..models import User, EmailOTP
from ..email_service import send_otp_email, verify_otp
from ..security import create_access_token
from ..schemas import UserOut
from datetime import datetime


router = APIRouter()


class EmailAuthRequest(BaseModel):
    email: EmailStr
    purpose: str = "login"  # "login" or "signup"


class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp_code: str
    purpose: str = "login"
    name: str = None  # Required for signup


class EmailAuthResponse(BaseModel):
    message: str
    email: str


class VerifyOTPResponse(BaseModel):
    access_token: str
    user: UserOut
    token_type: str = "bearer"


@router.post("/send-otp", response_model=EmailAuthResponse)
async def send_otp(request: EmailAuthRequest, db: Session = Depends(get_db)):
    """Send OTP to email for login or signup"""
    
    # Check if user exists
    existing_user = db.query(User).filter(User.email == request.email).first()
    
    if request.purpose == "login":
        if not existing_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No account found with this email address. Please sign up first."
            )
    elif request.purpose == "signup":
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="An account with this email already exists. Please login instead."
            )
    
    # Send OTP email
    try:
        await send_otp_email(db, request.email, request.purpose)
        return EmailAuthResponse(
            message=f"Verification code sent to {request.email}",
            email=request.email
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to send email: {str(e)}"
        )


@router.post("/verify-otp", response_model=VerifyOTPResponse)
async def verify_otp_endpoint(request: VerifyOTPRequest, db: Session = Depends(get_db)):
    """Verify OTP and authenticate user"""
    
    # Verify OTP
    if not verify_otp(db, request.email, request.otp_code, request.purpose):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification code"
        )
    
    # Get or create user
    user = db.query(User).filter(User.email == request.email).first()
    
    if request.purpose == "signup":
        if not request.name:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Name is required for signup"
            )
        
        if user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User already exists"
            )
        
        # Create new user
        user = User(
            email=request.email,
            name=request.name,
            role="user"
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    
    elif request.purpose == "login":
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
    
    # Create access token
    access_token = create_access_token(data={"sub": user.email})
    
    return VerifyOTPResponse(
        access_token=access_token,
        user=UserOut.from_orm(user)
    )


@router.get("/check-email")
async def check_email(email: str, db: Session = Depends(get_db)):
    """Check if email exists in the system"""
    user = db.query(User).filter(User.email == email).first()
    return {
        "exists": user is not None,
        "user_info": {
            "name": user.name if user else None,
            "email": user.email if user else None
        } if user else None
    }
