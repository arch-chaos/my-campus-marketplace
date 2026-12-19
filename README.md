
# Campus Marketplace

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=24&pause=1000&color=4F46E5&center=true&vCenter=true&width=650&lines=Campus+Marketplace;Buy%2C+Sell+%26+Exchange+Within+Your+Campus;A+Student-Focused+Marketplace" alt="Campus Marketplace animated title" />
</p>

<p align="center">
  A full-stack marketplace platform that allows students to buy and sell products within their campus.
</p>

<p align="center">
  <a href="https://campus-marketplace-rosy.vercel.app/">
    <img src="https://img.shields.io/badge/Live%20Website-Visit%20Now-4F46E5?style=for-the-badge" alt="Live Website" />
  </a>
  <a href="https://github.com/arch-chaos/my-campus-marketplace">
    <img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github" alt="GitHub Repository" />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-Frontend-61DAFB?style=flat-square&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=flat-square&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-API-000000?style=flat-square&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=flat-square&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Deployed-Vercel%20%26%20Render-000000?style=flat-square" />
</p>

---

## Overview

Campus Marketplace is a full-stack web application designed to make buying and selling within a college campus easier.

Students can explore products listed by other students, upload their own products, manage their listings, add items to their cart or wishlist, and complete purchases through an integrated payment system.

The platform focuses on providing a simple and convenient marketplace experience specifically for the campus community.

## Live Deployment

| Component | Platform | Link |
|---|---|---|
| Frontend | Vercel | [Open Website](https://campus-marketplace-rosy.vercel.app/) |
| Backend API | Render | [Open API](https://campus-marketplace-api-ibk5.onrender.com/) |
| Source Code | GitHub | [View Repository](https://github.com/arch-chaos/my-campus-marketplace) |

## Features

### Authentication and Account Security
- User registration and login.
- Email OTP verification.
- JWT-based authentication.
- Protected routes for authenticated users.
- Password management.
- Account details management.

### Marketplace
- Browse available campus products.
- View individual product details.
- Search and explore product listings.
- Upload products with images.
- Edit and delete personal listings.
- Manage product availability and stock.

### Shopping
- Add products to cart.
- Update product quantities.
- Add products to wishlist.
- Review cart before checkout.
- Stock validation during purchasing.

### Orders and Payments
- Integrated Razorpay payment gateway.
- Secure payment verification.
- Order creation and management.
- Order history.
- Downloadable invoices.

### User Profile
- Manage personal account information.
- Upload and update profile pictures.
- View personal product listings.
- Track orders and purchase history.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| Vite | Frontend development and build tool |
| JavaScript | Application logic |
| CSS | Styling and responsive layouts |
| Node.js | Backend runtime |
| Express.js | Backend API and routing |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modelling and queries |
| JWT | Authentication |
| Cloudinary | Product image storage |
| Razorpay | Payment integration |
| Brevo | Email OTP delivery |
| Vercel | Frontend deployment |
| Render | Backend deployment |
| Git and GitHub | Version control |

## System Architecture

```mermaid
flowchart TD
    A[Student / User] --> B[React Frontend]
    B --> C[Axios API Requests]
    C --> D[Express Backend]
    D --> E[Authentication Middleware]
    E --> F[Controllers]
    F --> G[Mongoose Models]
    G --> H[(MongoDB Atlas)]

    F --> I[Cloudinary]
    F --> J[Brevo Email Service]
    F --> K[Razorpay Payment Gateway]

    B --> L[Vercel Hosting]
    D --> M[Render Hosting]
```

## Project Structure

```text
my-campus-marketplace/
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
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── index.css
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
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- Git
- MongoDB Atlas account

### 1. Clone the Repository

```bash
git clone https://github.com/arch-chaos/my-campus-marketplace.git
cd my-campus-marketplace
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

Create a `.env` file inside the `server` directory and configure the required database, authentication, email, image-storage, and payment credentials.

Create a `.env` file inside the `client` directory for the frontend API URL.

Never upload environment files or secret credentials to GitHub.

### 5. Run the Backend

```bash
cd server
npm run dev
```

### 6. Run the Frontend

```bash
cd client
npm run dev
```

Open the local frontend URL displayed by Vite in your terminal.

## Application Workflow

```mermaid
flowchart TD
    A[Open Campus Marketplace] --> B{Logged In?}
    B -- No --> C[Register or Login]
    C --> D[Email Verification]
    D --> E[Access Marketplace]
    B -- Yes --> E

    E --> F[Browse Products]
    E --> G[Sell a Product]
    E --> H[Wishlist]
    F --> I[Add to Cart]
    I --> J[Checkout]
    J --> K[Razorpay Payment]
    K --> L[Payment Verification]
    L --> M[Order Confirmation]
    M --> N[Order History]
```

## Backend Architecture

The backend follows a modular structure to keep different responsibilities separated.

| Folder | Responsibility |
|---|---|
| `config` | Database and external service configuration |
| `controllers` | Application logic for API requests |
| `middleware` | Authentication, verification and file-upload processing |
| `models` | MongoDB database schemas |
| `routes` | API endpoint definitions |
| `utils` | Reusable helper functions |
| `server.js` | Express application setup and route registration |

## Security

The application includes several security-related measures:

- Password hashing.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Protected backend routes.
- Email verification.
- Input and file-upload validation.
- Restricted image uploads.
- Rate limiting for authentication and OTP requests.
- Environment variables for sensitive credentials.

## Deployment

The application is deployed using separate frontend and backend hosting services.

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **Image Storage:** Cloudinary

The React frontend communicates with the Express backend through API requests. The backend handles authentication, database operations, business logic, and integrations with external services.

## Future Improvements

- Improved product filtering and sorting.
- Enhanced analytics dashboard.
- Better mobile experience.
- Additional marketplace management features.
- Further performance and security improvements.

## Author

**Vishal Jangir**

B.Tech – Computer Science and Engineering (Cybersecurity)

[GitHub Repository](https://github.com/arch-chaos/my-campus-marketplace)

---

<p align="center">
  Made as an individual full-stack development project.
</p>
