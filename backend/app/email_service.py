import aiosmtplib
import random
import string
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from jinja2 import Template
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from .models import EmailOTP
from .config import settings


def generate_otp() -> str:
    """Generate a 6-digit OTP"""
    return ''.join(random.choices(string.digits, k=6))


async def send_email(to_email: str, subject: str, html_content: str, text_content: str = None):
    """Send an email using SMTP"""
    msg = MIMEMultipart('alternative')
    msg['Subject'] = subject
    msg['From'] = settings.SMTP_FROM_EMAIL
    msg['To'] = to_email

    # Add text content if provided
    if text_content:
        text_part = MIMEText(text_content, 'plain')
        msg.attach(text_part)

    # Add HTML content
    html_part = MIMEText(html_content, 'html')
    msg.attach(html_part)

    # Send the email
    await aiosmtplib.send(
        msg,
        hostname=settings.SMTP_HOST,
        port=settings.SMTP_PORT,
        start_tls=settings.SMTP_USE_TLS,
        username=settings.SMTP_USERNAME,
        password=settings.SMTP_PASSWORD,
    )


def create_otp_email_template(otp_code: str, purpose: str) -> tuple[str, str]:
    """Create email content for OTP"""
    
    if purpose == "login":
        subject = "Your TeeShop Login Code"
        title = "Login to TeeShop"
        message = "Use this code to complete your login:"
    else:  # signup
        subject = "Welcome to TeeShop - Verify Your Email"
        title = "Welcome to TeeShop!"
        message = "Use this code to complete your registration:"

    html_template = Template("""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>{{ subject }}</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .logo { font-size: 24px; font-weight: bold; color: #2563eb; }
            .otp-box { 
                background: #f8fafc; 
                border: 2px solid #e2e8f0; 
                padding: 20px; 
                text-align: center; 
                margin: 20px 0;
                border-radius: 8px;
            }
            .otp-code { 
                font-size: 32px; 
                font-weight: bold; 
                color: #1e40af; 
                letter-spacing: 4px;
                margin: 10px 0;
            }
            .footer { 
                margin-top: 30px; 
                padding-top: 20px; 
                border-top: 1px solid #e2e8f0; 
                font-size: 14px; 
                color: #64748b;
                text-align: center;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="logo">TeeShop</div>
                <h1>{{ title }}</h1>
            </div>
            
            <p>{{ message }}</p>
            
            <div class="otp-box">
                <p style="margin: 0; font-size: 16px; color: #475569;">Your verification code is:</p>
                <div class="otp-code">{{ otp_code }}</div>
                <p style="margin: 0; font-size: 14px; color: #64748b;">This code will expire in 10 minutes.</p>
            </div>
            
            <p>If you didn't request this code, please ignore this email.</p>
            
            <div class="footer">
                <p>© 2025 TeeShop. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """)
    
    text_template = Template("""
    {{ title }}
    
    {{ message }}
    
    Your verification code: {{ otp_code }}
    
    This code will expire in 10 minutes.
    
    If you didn't request this code, please ignore this email.
    
    © 2025 TeeShop. All rights reserved.
    """)
    
    html_content = html_template.render(
        subject=subject,
        title=title,
        message=message,
        otp_code=otp_code
    )
    
    text_content = text_template.render(
        title=title,
        message=message,
        otp_code=otp_code
    )
    
    return subject, html_content, text_content


async def send_otp_email(db: Session, email: str, purpose: str = "login") -> str:
    """Generate and send OTP to email"""
    # Clean up old expired OTPs for this email
    db.query(EmailOTP).filter(
        EmailOTP.email == email,
        EmailOTP.expires_at < datetime.utcnow()
    ).delete()
    db.commit()
    
    # Generate new OTP
    otp_code = generate_otp()
    expires_at = datetime.utcnow() + timedelta(minutes=10)
    
    # Save OTP to database
    otp_record = EmailOTP(
        email=email,
        otp_code=otp_code,
        purpose=purpose,
        expires_at=expires_at
    )
    db.add(otp_record)
    db.commit()
    
    # Create email content
    subject, html_content, text_content = create_otp_email_template(otp_code, purpose)
    
    # Send email
    await send_email(email, subject, html_content, text_content)
    
    return otp_code  # Return for testing purposes


def verify_otp(db: Session, email: str, otp_code: str, purpose: str = "login") -> bool:
    """Verify OTP code"""
    otp_record = db.query(EmailOTP).filter(
        EmailOTP.email == email,
        EmailOTP.otp_code == otp_code,
        EmailOTP.purpose == purpose,
        EmailOTP.verified == False,
        EmailOTP.expires_at > datetime.utcnow()
    ).first()
    
    if otp_record:
        otp_record.verified = True
        db.commit()
        return True
    
    return False
