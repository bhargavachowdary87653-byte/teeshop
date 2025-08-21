# TeeShop - E-commerce T-shirt Store

A modern, full-stack e-commerce application for selling t-shirts, built with Next.js 15 and FastAPI.

## 🚀 Features

### Frontend (Next.js 15)
- **Modern UI**: Beautiful, responsive design with Tailwind CSS v4
- **Product Catalog**: Browse 6 different t-shirt designs
- **Shopping Cart**: Add/remove items, view cart summary
- **Email OTP Authentication**: Secure login/signup using email verification
- **Checkout Flow**: Complete order processing with shipping info
- **Order Management**: View order history and confirmations
- **Admin Dashboard**: Product management with image uploads
- **Auto-fill**: Returning users get pre-filled checkout forms

### Backend (FastAPI)
- **RESTful API**: Complete CRUD operations for products, orders, users
- **Email OTP System**: SMTP-based authentication with beautiful HTML emails
- **JWT Authentication**: Secure token-based auth with role management
- **Image Upload**: Product image management with file uploads
- **Database**: SQLite with SQLAlchemy ORM
- **Admin Panel**: Backend admin functions and statistics
- **CORS Enabled**: Cross-origin requests supported

## 🛠 Tech Stack

### Frontend
- **Next.js 15** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS v4**
- **Radix UI** (Primitives)
- **Lucide React** (Icons)

### Backend
- **FastAPI**
- **SQLAlchemy** (ORM)
- **SQLite** (Database)
- **Pydantic** (Data validation)
- **JWT** (Authentication)
- **aiosmtplib** (Email sending)
- **Jinja2** (Email templates)

## 📁 Project Structure

```
tshirt/
├── my-app/                 # Next.js frontend
│   ├── app/               # App router pages
│   ├── components/        # React components
│   ├── lib/              # Utilities and services
│   └── public/           # Static assets
├── backend/               # FastAPI backend
│   ├── app/              # Application code
│   │   ├── routers/      # API endpoints
│   │   ├── models.py     # Database models
│   │   └── main.py       # FastAPI app
│   └── requirements.txt  # Python dependencies
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+**
- **Python 3.12+**
- **Git**

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd tshirt
```

### 2. Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create environment file
cp .env.example .env
# Edit .env with your Gmail SMTP credentials (see Email Setup section)

# Start the backend
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup
```bash
cd my-app

# Install dependencies
npm install

# Create environment file
echo "NEXT_PUBLIC_API_BASE_URL=http://localhost:8000" > .env.local

# Start the frontend
npm run dev
```

### 4. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Admin Panel**: http://localhost:3000/admin (login: admin@teeshop.com / admin123)

## 📧 Email Setup (Gmail SMTP)

### 1. Enable 2-Factor Authentication
1. Go to [Google Account Settings](https://myaccount.google.com)
2. Navigate to **Security** → **2-Step Verification**
3. Enable 2-Step Verification

### 2. Generate App Password
1. Go to **Security** → **2-Step Verification** → **App passwords**
2. Select "Mail" and "Other (Custom name)"
3. Enter "TeeShop" as the name
4. Copy the 16-character password

### 3. Update Environment Variables
Edit `backend/.env`:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USE_TLS=true
SMTP_USERNAME=your-gmail@gmail.com
SMTP_PASSWORD=your-16-char-app-password
SMTP_FROM_EMAIL=your-gmail@gmail.com
```

## 🛒 How to Use

### For Customers
1. **Browse Products**: Visit the homepage to see available t-shirts
2. **Add to Cart**: Click "Add to Cart" on any product
3. **Checkout**: 
   - Enter your email for OTP authentication
   - Fill shipping information (auto-filled for returning users)
   - Complete payment details
4. **Order Confirmation**: Receive order confirmation with details

### For Admins
1. **Admin Login**: Go to `/admin` and login with admin credentials
2. **Dashboard**: View sales statistics and order summaries
3. **Product Management**: 
   - Add new products with images
   - Edit existing products
   - Upload product images
   - Import sample data
4. **Order Management**: View and update order statuses

## 🔑 API Endpoints

### Authentication
- `POST /email-auth/send-otp` - Send OTP to email
- `POST /email-auth/verify-otp` - Verify OTP and authenticate
- `GET /email-auth/check-email` - Check if email exists

### Products
- `GET /products/` - Get all products
- `POST /products/` - Create product (admin)
- `PUT /products/{id}` - Update product (admin)
- `DELETE /products/{id}` - Delete product (admin)

### Orders
- `POST /orders/` - Create order
- `GET /orders/me` - Get user's orders
- `GET /orders/{id}` - Get specific order

### Admin
- `GET /admin/stats` - Get dashboard statistics
- `GET /orders/admin/all` - Get all orders (admin)
- `PUT /admin/orders/{id}/status` - Update order status (admin)

## 🎨 Features Showcase

### Email OTP Authentication
- Beautiful HTML email templates
- 6-digit verification codes
- 10-minute expiration
- Automatic user detection (login vs signup)
- Rate limiting with 60-second cooldown

### Product Management
- Image upload with preview
- CRUD operations
- Sample data import
- Real-time updates

### Shopping Experience
- Responsive design
- Smooth checkout flow
- Order tracking
- Email notifications

## 🔧 Development

### Adding New Features
1. **Frontend**: Add components in `my-app/components/`
2. **Backend**: Add routes in `backend/app/routers/`
3. **Database**: Update models in `backend/app/models.py`

### Environment Variables
- **Frontend**: `my-app/.env.local`
- **Backend**: `backend/.env`

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📞 Support

For questions or issues, please open an issue on GitHub or contact the development team.

---

**Built with ❤️ using Next.js and FastAPI**
