# Email OTP Setup Guide

## Overview
The email OTP system replaces Google OAuth and allows users to login/signup using their email address. They receive a 6-digit verification code via email.

## Required Environment Variables

Create a `.env` file in the `backend` directory with the following variables:

```env
# Database
DATABASE_URL=sqlite:///./teeshop.db

# JWT
SECRET_KEY=dev-secret-key-change-me-in-production
ACCESS_TOKEN_EXPIRE_MINUTES=60

# Admin
ADMIN_EMAIL=admin@teeshop.com
ADMIN_PASSWORD=admin123

# SMTP Email Settings
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USE_TLS=true
SMTP_USERNAME=your-gmail@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM_EMAIL=your-gmail@gmail.com
```

## Gmail Setup Instructions

1. **Enable 2-Factor Authentication**
   - Go to [Google Account Settings](https://myaccount.google.com)
   - Navigate to Security > 2-Step Verification
   - Enable 2-Step Verification if not already enabled

2. **Generate App Password**
   - Go to Security > 2-Step Verification > App passwords
   - Select "Mail" as the app and "Other" as the device
   - Enter "TeeShop" as the device name
   - Copy the generated 16-character password (remove spaces)

3. **Update Environment Variables**
   - Replace `your-gmail@gmail.com` with your actual Gmail address
   - Replace `your-app-password` with the 16-character app password

## Alternative Email Providers

### Outlook/Hotmail
```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_USE_TLS=true
```

### Yahoo Mail
```env
SMTP_HOST=smtp.mail.yahoo.com
SMTP_PORT=587
SMTP_USE_TLS=true
```

## Testing Without Email

For development/testing purposes, you can run the system without configuring SMTP. The OTP codes will be printed to the console logs instead of being sent via email.

## How It Works

1. **User enters email** → System checks if account exists
2. **New user**: Asked for name, then OTP sent
3. **Existing user**: OTP sent immediately
4. **User enters OTP** → System verifies and authenticates
5. **Auto-fill**: For existing users, their information is auto-filled in checkout

## API Endpoints

- `POST /email-auth/send-otp` - Send OTP to email
- `POST /email-auth/verify-otp` - Verify OTP and authenticate
- `GET /email-auth/check-email` - Check if email exists

## Security Features

- OTPs expire after 10 minutes
- Rate limiting with 60-second cooldown between requests
- Secure random 6-digit code generation
- Previous OTPs are invalidated when new ones are generated
