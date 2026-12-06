# 🍃 Food Rescue Intelligence
### Smart Food Waste Tracking and Distribution Management System

Food Rescue Intelligence is a web-based food waste management and distribution platform designed to reduce food wastage by connecting restaurants, NGOs, and volunteers through a centralized system.

The platform enables restaurants to donate surplus food, NGOs to request available donations, and volunteers to manage food pickup and delivery. It provides a structured workflow to make food redistribution more organized, transparent, and efficient.

---

## 📌 Problem Statement

A significant amount of edible food is wasted by restaurants and food establishments, while many people are still in need of food assistance.

The lack of an organized platform for connecting food donors with NGOs and volunteers creates difficulties in managing food donations, requests, transportation, and delivery tracking.

Food Rescue Intelligence aims to address this problem through a centralized digital platform.

## 🎯 Project Objectives

- Reduce food wastage by promoting food redistribution.
- Connect restaurants with NGOs and volunteers.
- Manage food donations and requests digitally.
- Track food distribution and delivery status.
- Maintain organized records using a relational database.
- Improve transparency and coordination among users.

## ✨ Key Features

### 1. User Authentication and Management
- User registration and login.
- Role-based access control.
- Admin approval of new accounts.
- Secure password handling through backend hashing.

### 2. Restaurant Dashboard
- Create and manage food donations.
- Add food quantity and category details.
- Maintain food availability information.
- Track donation reservation status.

### 3. NGO Dashboard
- View available food donations.
- Submit food requests.
- Track request approval.
- Monitor distribution and delivery status.
- Confirm received food.

### 4. Volunteer Dashboard
- View assigned deliveries.
- Manage pickup and delivery activities.
- Update delivery progress.
- Track distribution status.

### 5. Admin Dashboard
- Manage registered users.
- Approve or reject accounts and food requests.
- Assign available volunteers.
- Monitor donations and distributions.
- View overall platform activities.

### 6. Map and Location Integration
- Display registered organizations on a map.
- Use OpenStreetMap with Leaflet.
- Support organization location selection.
- Store latitude and longitude coordinates.

### 7. Food Distribution Tracking

The system supports the following delivery workflow:

`ASSIGNED → PICKED_UP → IN_TRANSIT → DELIVERED → RECEIVED`

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | Next.js, React.js |
| Styling | Tailwind CSS |
| Programming Language | JavaScript, TypeScript |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | Oracle Database |
| Database Language | SQL and PL/SQL |
| Database Connectivity | node-oracledb |
| Maps | OpenStreetMap, Leaflet |
| Authentication | JWT |
| Password Security | bcrypt |
| UI Enhancements | Framer Motion, Lucide React |

## 👥 User Roles

| Role | Responsibilities |
|---|---|
| Admin | User approval, request approval, volunteer assignment and monitoring |
| Restaurant | Food donation management |
| NGO | Food requests and delivery confirmation |
| Volunteer | Food pickup and delivery management |

## 🔄 System Workflow

1. A user registers as a Restaurant, NGO, or Volunteer.
2. The Admin reviews and activates the account.
3. A Restaurant creates a food donation.
4. An NGO views available donations and submits a request.
5. The Admin approves the food request.
6. The Admin assigns an available volunteer.
7. The Volunteer picks up the food and updates delivery progress.
8. The NGO confirms successful food receipt.
9. The system maintains the corresponding records and status updates.

## 🗄️ Database Management

The project uses Oracle Database as its relational database management system.

Major database entities include:

- USERS
- RESTAURANTS
- NGOS
- VOLUNTEERS
- FOOD_CATEGORIES
- FOOD_DONATIONS
- FOOD_REQUESTS
- DISTRIBUTIONS
- DELIVERY_UPDATES
- DELIVERY_LOCATIONS
- AUDIT_LOGS

### DBMS Concepts Implemented

- Primary Keys and Foreign Keys
- NOT NULL, UNIQUE, CHECK and DEFAULT constraints
- Entity Relationship Modelling
- SQL DDL, DML and DQL
- Joins and Aggregate Functions
- Database Normalization
- PL/SQL Functions and Procedures
- Explicit Cursors
- Database Triggers
- Exception Handling
- Transactions using COMMIT, ROLLBACK and SAVEPOINT

## 📁 Project Structure

```text
Food-Rescue-Intelligence/
│
├── FoodRescueBackend/
│   ├── config/
│   │   └── db.js
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── food-rescue-frontend/
│   ├── app/
│   │   ├── dashboard/
│   │   │   ├── admin/
│   │   │   ├── ngo/
│   │   │   ├── restaurant/
│   │   │   └── volunteer/
│   │   ├── login/
│   │   ├── register/
│   │   └── map/
│   ├── components/
│   ├── public/
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js and npm
- Oracle Database
- Git
- VS Code (recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/Farhan043/Food-Rescue-Intelligence.git
```

```bash
cd Food-Rescue-Intelligence
```

### 2. Backend Setup

```bash
cd FoodRescueBackend
npm install
```

Configure the backend environment variables in a `.env` file:

```env
DB_USER=your_oracle_username
DB_PASSWORD=your_oracle_password
DB_CONNECT_STRING=your_oracle_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
```

Start the backend:

```bash
node server.js
```

### 3. Frontend Setup

Open another terminal:

```bash
cd food-rescue-frontend
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

**Note:** Configure the Oracle database and required environment variables before running the application. Never upload actual credentials or environment files to GitHub.

## 🔐 Security

- Role-based access control.
- JWT-based authentication.
- Password hashing.
- Environment-based database credentials.
- Admin-controlled account activation.

## 🚀 Future Scope

- Real-time delivery notifications.
- Advanced food donation analytics.
- Improved route optimization.
- Mobile application integration.
- Automated food expiry alerts.
- Integration with more NGOs and food donation organizations.

## 👨‍💻 Developer

**Farhan043**

GitHub: https://github.com/Farhan043

## 📄 License

This project was developed for academic and educational purposes.
