
<div align="center">

# Campus Marketplace

### Your Campus. Your Marketplace. One Community.

A dedicated student-to-student marketplace that makes buying and selling within a university campus simple, secure, and convenient.

<br/>

![React](https://img.shields.io/badge/React-2025-blue?style=for-the-badge&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Backend-green?style=for-the-badge&logo=nodedotjs)
![Express](https://img.shields.io/badge/Express.js-API-black?style=for-the-badge&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-green?style=for-the-badge&logo=mongodb)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow?style=for-the-badge&logo=javascript)
![Vite](https://img.shields.io/badge/Vite-Frontend-purple?style=for-the-badge&logo=vite)

<br/>

[Live Demo](https://campus-marketplace-rosy.vercel.app) •
[Report Bug](https://github.com/arch-chaos/Campus-Marketplace/issues) •
[Request Feature](https://github.com/arch-chaos/Campus-Marketplace/issues)

</div>

---

## Overview

Campus Marketplace is a full-stack web application designed to create a dedicated buying and selling ecosystem for university students.

Students can discover products listed by other students, sell their unused items, manage shopping carts and wishlists, make payments, and track their orders — all through a single platform.

Unlike traditional e-commerce platforms, Campus Marketplace focuses on student communities, making it easier to exchange products within a shared campus environment.

The platform is built using the MERN stack with additional integrations for image storage, email verification, and online payments.

## Features

<table>
<tr>
<td width="50%">

### Authentication & Security
- User registration and login
- Secure password handling
- JWT-based authentication
- HTTP-only authentication cookies
- Email OTP verification
- Protected routes
- Verified-user restrictions

</td>
<td width="50%">

### Marketplace
- Browse available products
- View detailed product information
- Product categories and conditions
- Search and product discovery
- Multiple product images
- Student product listings

</td>
</tr>
<tr>
<td width="50%">

### Shopping Experience
- Add products to cart
- Update product quantities
- Wishlist functionality
- Stock availability checks
- Checkout process
- Campus pickup support

</td>
<td width="50%">

### Seller Dashboard
- Create product listings
- Upload product images
- Manage personal listings
- Edit product information
- Update stock availability
- Delete eligible listings

</td>
</tr>
<tr>
<td width="50%">

### Payments & Orders
- Razorpay payment integration
- Test-mode payment processing
- Order creation and tracking
- Order history
- Payment status management
- Invoice generation

</td>
<td width="50%">

### Account Management
- Profile management
- Profile picture management
- Email verification
- Password management
- Account details
- Orders and purchase history

</td>
</tr>
</table>

## Screenshots

<div align="center">

<!-- Add your project screenshots to client/public/screenshots/ -->

| Marketplace | Product Details |
|:---:|:---:|
| ![Marketplace](client/public/screenshots/marketplace.png) | ![Product Details](client/public/screenshots/product-details.png) |

| Shopping Cart | Seller Dashboard |
|:---:|:---:|
| ![Cart](client/public/screenshots/cart.png) | ![My Listings](client/public/screenshots/my-listings.png) |

| Login | User Profile |
|:---:|:---:|
| ![Login](client/public/screenshots/login.png) | ![Profile](client/public/screenshots/profile.png) |

</div>

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Component-based user interface |
| Vite | Development server and build tool |
| JavaScript | Application logic |
| CSS3 | Styling and responsive layouts |
| Axios | HTTP requests to backend APIs |
| React Router | Client-side navigation |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API and server framework |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB object modelling |
| JSON Web Token | User authentication |
| bcrypt | Password hashing |
| Multer | Image upload handling |
| Cloudinary | Cloud image storage |
| Razorpay | Payment gateway |
| Brevo | Email OTP delivery |
| PDFKit | Invoice generation |

## System Architecture

Campus Marketplace follows a client-server architecture.

```mermaid
flowchart TD
    A[Student / User] --> B[React Frontend]
    B --> C[Axios API Service]
    C --> D[Express.js Backend]
    D --> E[Authentication Middleware]
    E --> F[Route Handlers]
    F --> G[Controllers]
    G --> H[Mongoose Models]
    H --> I[(MongoDB Atlas)]

    G --> J[Cloudinary]
    G --> K[Brevo Email Service]
    G --> L[Razorpay Payment Gateway]

    I --> G
    J --> G
    K --> G
    L --> G

    G --> D
    D --> C
    C --> B
    B --> A
```

### How It Works

1. A user interacts with the React frontend.
2. Axios sends an HTTP request to the Express backend.
3. Express routes identify the requested operation.
4. Middleware handles authentication, authorization, and request validation where required.
5. Controllers execute application logic.
6. Mongoose communicates with MongoDB Atlas.
7. External services handle tasks such as image storage, email delivery, and payments.
8. The backend returns a JSON response to the frontend.
9. React updates the interface based on the response.

## Project Structure

```text
Campus-Marketplace/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   │
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── authContextValue.js
│   │   │   └── useAuth.js
│   │   │
│   │   ├── pages/
│   │   │   ├── AccountDetails.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Chat.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── MyListings.jsx
│   │   │   ├── MyOrders.jsx
│   │   │   ├── Orders.jsx
│   │   │   ├── ProductDetails.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── SellProduct.jsx
│   │   │   ├── Signup.jsx
│   │   │   └── Wishlist.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   ├── cloudinary.js
│   │   ├── db.js
│   │   └── razorpay.js
│   │
│   ├── controllers/
│   │   ├── accountController.js
│   │   ├── authController.js
│   │   ├── cartController.js
│   │   ├── orderController.js
│   │   ├── otpController.js
│   │   ├── productController.js
│   │   └── wishlistController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── requireVerifiedEmail.js
│   │   └── uploadMiddleware.js
│   │
│   ├── models/
│   │   ├── EmailOtp.js
│   │   ├── Order.js
│   │   ├── Product.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── accountRoutes.js
│   │   ├── authRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── historyRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── productRoutes.js
│   │   └── wishlistRoutes.js
│   │
│   ├── utils/
│   │   ├── generateToken.js
│   │   ├── otpUtils.js
│   │   └── sendOtpEmail.js
│   │
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Installation & Setup

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- [MongoDB Atlas](https://www.mongodb.com/atlas)
- [Git](https://git-scm.com/)
- A code editor such as [Visual Studio Code](https://code.visualstudio.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/arch-chaos/Campus-Marketplace.git
cd Campus-Marketplace
```

### 2. Install Frontend Dependencies

```bash
cd client
npm install
```

### 3. Install Backend Dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_sender_email
```

Create a `.env` file inside the `client` directory.

```env
VITE_API_URL=http://localhost:5000
```

Never commit environment files, API keys, database credentials, or payment secrets to GitHub.

### 5. Start the Backend

```bash
cd server
npm run dev
```

### 6. Start the Frontend

```bash
cd client
npm run dev
```

Open the application:

```text
http://localhost:5173
```

## Application Modules

### 1. Authentication Module

Handles user registration, login, logout, and session management.

- JWT-based authentication.
- Secure HTTP-only cookies.
- Password hashing.
- Email OTP verification.
- Protected application functionality.

### 2. Product Management Module

Allows students to create and manage product listings.

- Product title and description.
- Price and stock information.
- Product category and condition.
- Multiple product images.
- Seller ownership validation.
- Listing availability management.

### 3. Cart & Wishlist Module

Provides shopping-related functionality.

- Add and remove cart items.
- Update quantities.
- Check stock availability.
- Save products to wishlist.
- Calculate cart totals.

### 4. Payment & Order Module

Handles checkout and payment processing.

- Razorpay integration.
- Payment verification.
- Order management.
- Purchase history.
- Invoice generation.

### 5. Account Management Module

Allows users to manage their account information.

- Update personal details.
- Manage profile pictures.
- Change account credentials.
- Manage email verification.
- Access order information.

## Security Considerations

Security is an important part of Campus Marketplace.

- Passwords are stored using hashing rather than plain text.
- JWT authentication is used to identify logged-in users.
- HTTP-only cookies help protect authentication tokens from JavaScript access.
- Protected backend routes restrict unauthorized access.
- Email verification adds an additional account-verification layer.
- Product ownership checks prevent users from modifying other users' listings.
- Stock validation helps prevent purchases beyond available inventory.
- Environment variables keep sensitive configuration outside source code.
- Payment verification is handled through the payment integration.

## Deployment

The application is deployed using cloud-based hosting services.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Image Storage | Cloudinary |
| Payment Gateway | Razorpay |
| Email Service | Brevo |

### Live Application

**Frontend:** https://campus-marketplace-rosy.vercel.app

**Backend:** https://campus-marketplace-api-ibk5.onrender.com

## Future Improvements

- Advanced product filtering and sorting.
- Real-time student-to-student messaging.
- Campus-specific user verification.
- Improved seller analytics.
- Product ratings and reviews.
- Enhanced mobile responsiveness.
- Notification system for orders and listings.
- Additional payment and delivery options.

## Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.

```bash
git checkout -b feature/your-feature
```

3. Make your changes.
4. Commit your changes.

```bash
git add .
git commit -m "Add: your feature description"
```

5. Push your branch.

```bash
git push origin feature/your-feature
```

6. Open a Pull Request.

Please ensure your changes are tested before submitting a pull request.

## Team

Developed as a collaborative academic capstone project.

| Contributor | GitHub |
|---|---|
| Vishal | [@arch-chaos](https://github.com/arch-chaos) |
| Kunal | [GitHub](https://github.com/) |
| Ravi | [GitHub](https://github.com/) |
| Royal | [GitHub](https://github.com/) |

## License

This project is developed for academic and educational purposes.

---

<div align="center">

### Campus Marketplace

**Connecting students through a smarter campus economy.**

If you find this project interesting, consider giving it a ⭐

[Back to Top](#campus-marketplace)

</div>
