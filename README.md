# AyurGenX Backend System

A premium, state-of-the-art backend service built with **Node.js**, **Fastify**, and **PostgreSQL** (via Sequelize ORM). This system is designed as a modular, scalable architecture with distinct layers for Interfaces, Models, Services, Controllers, and Routes.

---

## 🌟 Features Completed

1. **Authentication Module**
   - User Registration (Signup) with automatic validation.
   - User Login with secure password comparisons.
   - Secure Password Hashing using `bcrypt`.
   - JWT-based authentication token generation and verification (`decodeToken` middleware).

2. **User Profile Module**
   - Create and Update profiles including demographic and Ayurvedic wellness configurations.
   - Fetching user profiles.
   - Field constraint validations (enums for lifestyles and goals).

3. **Wellness Assessment Module**
   - Submit assessment answers (sleep, stress, digestion, energy, water intake).
   - Fetch user assessment submission history.
   - Fully connected database mappings associating assessments with users.

4. **Result Module**
   - Automatically computes a dummy wellness score (out of 100).
   - Calculates Vata/Pitta/Kapha percentages deterministically based on assessment responses.
   - Generates 3 custom lifestyle recommendations.
   - Includes a clear disclaimer indicating that this uses dummy logic.

5. **AyurGenX Store Backend**
   - Product Catalog management with public fetch APIs.
   - Product detail views.
   - Automatic seeding of dummy product data (across 5 Ayurvedic categories) if the database is empty.
   - Fully interactive Shopping Cart (Add item to cart with stock validation, remove item, clear cart).
   - Placed Orders (Cart checkout process inside a database transaction, stock decrement, pricing snapshot).
   - User Order History retrieval with full product attachments.

6. **Admin APIs**
   - Verify role-based permissions (checks decoded token for `user_type === 'admin'`).
   - View all registered users and their profiles.
   - View all assessment submissions and computed wellness results.
   - View all orders and their buyer/item details.
   - Update order status (Pending / Confirmed / Shipped / Delivered / Cancelled).

---

## 📂 Project Architecture

```
src/
├── app.ts                 # Server entry point & Fastify startup lifecycle
├── config/                # Environment and configuration
├── controllers/           # HTTP controllers mapping requests to services
│   ├── admin.controller.ts
│   ├── assessment.controller.ts
│   ├── auth.controller.ts
│   ├── cart.controller.ts
│   ├── order.controller.ts
│   ├── product.controller.ts
│   └── profile.controller.ts
├── db/                    # Database configurations & migrations
├── interfaces/            # TypeScript interfaces
├── middleware/            # JWT verification middleware
├── models/                # Sequelize database models
│   ├── assessment.model.ts
│   ├── cart.model.ts
│   ├── changelog-model.ts
│   ├── order-item.model.ts
│   ├── order.model.ts
│   ├── product.model.ts
│   ├── profile.model.ts
│   └── user.model.ts
├── plugins/               # Fastify plugins (Sequelize & ModelInitializer)
├── routes/                # Route definitions mapping endpoints to controllers
│   ├── admin.route.ts
│   ├── assessment.route.ts
│   ├── auth.route.ts
│   ├── cart.route.ts
│   ├── index.ts           # Main router registration mapping prefixes
│   ├── order.route.ts
│   ├── product.route.ts
│   └── profile.route.ts
└── services/              # Business logic and CRUD database handlers
```

---

## 💾 Database Schema (ER Diagram Details)

The database schema defines the following structured tables in PostgreSQL:

```mermaid
erDiagram
    users ||--o| profiles : "has one"
    users ||--o{ assessments : "submits"
    users ||--o{ results : "obtains"
    users ||--o{ carts : "owns"
    users ||--o{ orders : "places"
    assessments ||--o| results : "evaluates to"
    products ||--o{ carts : "is inside"
    products ||--o{ order_items : "referenced in"
    orders ||--o{ order_items : "contains"

    users {
        uuid id PK
        string email
        string password
        enum user_type "user | admin"
        timestamp created_at
        timestamp updated_at
    }

    profiles {
        uuid id PK
        uuid user_id FK
        string name
        int age
        string gender
        enum lifestyle_type
        enum wellness_goal
        timestamp created_at
        timestamp updated_at
    }

    assessments {
        uuid id PK
        uuid user_id FK
        string sleep_quality
        string stress_level
        string digestion_status
        string energy_level
        string daily_activity_level
        string water_intake
        timestamp created_at
    }

    results {
        uuid id PK
        uuid user_id FK
        uuid assessment_id FK
        int wellness_score
        int vata_percentage
        int pitta_percentage
        int kapha_percentage
        jsonb lifestyle_suggestions
        timestamp created_at
    }

    products {
        uuid id PK
        string name
        text description
        decimal price
        enum category
        int stock
        timestamp created_at
        timestamp updated_at
    }

    carts {
        uuid id PK
        uuid user_id FK
        uuid product_id FK
        int quantity
        timestamp created_at
        timestamp updated_at
    }

    orders {
        uuid id PK
        uuid user_id FK
        enum status "Pending | Confirmed | Shipped | Delivered | Cancelled"
        decimal total_price
        timestamp created_at
        timestamp updated_at
    }

    order_items {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        int quantity
        decimal price
        timestamp created_at
    }
```

---

## 🛠️ Setup & Installation Instructions

### 1. Prerequisites
- **Node.js** (v18+)
- **npm** (v9+)
- **PostgreSQL** instance running locally or on a remote VM.

### 2. Configure Environment Variables
Create or update the `.env` file in the root directory:
```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=12345
DATABASE_NAME=qa
MIGRATION=yes
NODE_ENV=local
PORT=8801
JWT_SECRET=ERWERUWEIRWBNJCSAS
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Build and Run the App
To compile TypeScript and start the live development server:
```bash
# Compile TS
npm run build

# Start live development reload
npm run dev
```
The server will start up on `http://localhost:8801`. On boot, Sequelize will automatically synchronize your tables and verify database connectivity.

### 5. Running the Automated Tests
An automated script has been added to test the entire API lifecycle. In a separate terminal run:
```bash
node src/utility/verify.js
```

---

## 📖 API Documentation

All routes are prefixed by `/auth/api`. Protected routes require a header format: `Authorization: Bearer <your_jwt_token>`.

### 1. Authentication
* **POST `/auth/signup`**
  - Description: Create a new user. The first user to sign up or any email containing `admin` is automatically granted the `admin` role.
  - Body:
    ```json
    { "email": "john@test.com", "password": "securepassword" }
    ```
  - Response (201): User details & login token.

* **POST `/auth/login`**
  - Description: User authentication.
  - Body:
     ```json
    { "email": "john@test.com", "password": "securepassword" }
    ```
  - Response (200): User details & login token.

### 2. User Profile (Auth Required)
* **POST `/profile`**
  - Description: Creates or updates the user profile.
  - Body:
    ```json
    {
      "name": "John Doe",
      "age": 28,
      "gender": "Male",
      "lifestyle_type": "Working Professional",
      "wellness_goal": "Stress"
    }
    ```
    *(lifestyle_type options: Student, Working Professional, Founder, Homemaker)*
    *(wellness_goal options: Stress, Sleep, Digestion, Weight, Detox, Energy)*
  - Response (200): Saved profile details.

* **GET `/profile`**
  - Description: Fetch the user profile.
  - Response (200): Profile object.

### 3. Wellness Assessment & Results (Auth Required)
* **POST `/wellness/submit`**
  - Description: Submit assessment answers. Automatically calculates a dummy wellness score, dosha percentages, and returns suggestions.
  - Body:
    ```json
    {
      "sleep_quality": "poor",
      "stress_level": "high",
      "digestion_status": "good",
      "energy_level": "low",
      "daily_activity_level": "moderate",
      "water_intake": "moderate"
    }
    ```
  - Response (201): Created assessment object and evaluated dummy result.

* **GET `/wellness/result`**
  - Description: Retrieve latest wellness result scores, suggestions, and disclaimer.
  - Response (200): Wellness score, Vata/Pitta/Kapha percentages, lifestyle suggestions, and dummy disclaimer.

* **GET `/wellness/history`**
  - Description: Retrieve user's wellness assessment history.
  - Response (200): Array of assessment submissions with nested results.

### 4. AyurGenX Store Backend
* **GET `/products`**
  - Description: Retrieve all catalog products. Auto-seeds 5 dummy products if the table is empty. Can filter by query parameter `?category=Herbal Teas`.
  - Response (200): Array of products.

* **GET `/products/:id`**
  - Description: Fetch product details.
  - Response (200): Product details.

* **POST `/cart` (Auth Required)**
  - Description: Add an item to the shopping cart. Checks product availability and stock level.
  - Body:
    ```json
    { "product_id": "product-uuid", "quantity": 1 }
    ```
  - Response (200): Cart item.

* **GET `/cart` (Auth Required)**
  - Description: Retrieve the logged-in user's cart.
  - Response (200): Cart array containing product attachments.

* **DELETE `/cart/:productId` (Auth Required)**
  - Description: Remove a product from the user's cart.
  - Response (200): Success confirmation.

* **POST `/orders` (Auth Required)**
  - Description: Checks out cart items, decrements inventory, creates order line items, clears user cart. (Processed safely inside a database transaction).
  - Response (201): Final order object with nested order items.

* **GET `/orders` (Auth Required)**
  - Description: Fetch order history for the logged-in user.
  - Response (200): Array of previous orders.

### 5. Admin APIs (Admin Auth Required)
* **GET `/admin/users`**
  - Description: View all users and their profile details.
  - Response (200): Users array.

* **GET `/admin/assessments`**
  - Description: View all assessment submissions and results for all users.
  - Response (200): Submissions array.

* **GET `/admin/orders`**
  - Description: View all customer orders.
  - Response (200): Orders array.

* **PUT `/admin/orders/:orderId/status`**
  - Description: Update processing status of an order.
  - Body:
    ```json
    { "status": "Shipped" }
    ```
    *(options: Pending, Confirmed, Shipped, Delivered, Cancelled)*
  - Response (200): Updated order details.

---

## ⚠️ Challenges Faced

1. **Sequelize Associations Redundancy**: 
   Initially, setting up model associations twice under the same alias created a Sequelize conflict. Cleaned up redundant declarations in `modelinitializer-plugin.ts` to form single, clean references.
   
2. **Dynamic Database Columns and Syncing**: 
   Since tables from older developer tests already existed in the target PostgreSQL database `qa`, simple `force: false` bootups failed due to missing columns (e.g. `user_type` column in `users`). Programmatically setting `force: true` temporarily dropped the stale schemas and recreated clean structures, which resolved the issue.

3. **Loopback IPv6 Resolution on Windows**:
   Connecting to `localhost:8801` inside integration tests defaulted to IPv6 loopback `::1` on Windows, causing `ECONNREFUSED`. Changing the test endpoints to target `127.0.0.1` successfully routed traffic using IPv4.
