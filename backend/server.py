from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timedelta, timezone
import jwt
from passlib.context import CryptContext
import re

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
SECRET_KEY = os.environ.get("SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Create the main app without a prefix
app = FastAPI(title="MenuManager API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class Restaurant(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    subdomain: str
    email: str
    phone: Optional[str] = None
    address: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    active: bool = True

class RestaurantCreate(BaseModel):
    name: str
    subdomain: str
    email: EmailStr
    phone: Optional[str] = None
    address: Optional[str] = None

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    restaurant_id: str
    role: str = "admin"  # For now, only admin
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    active: bool = True

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    restaurant_name: str
    restaurant_subdomain: str
    restaurant_phone: Optional[str] = None
    restaurant_address: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Category(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    color: str = "#3B82F6"  # Default blue
    restaurant_id: str
    active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None
    color: str = "#3B82F6"

class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    price: float
    category_id: str
    restaurant_id: str
    image: Optional[str] = None
    available: bool = True
    preparation_time: Optional[int] = None  # minutes
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    category_id: str
    image: Optional[str] = None
    available: bool = True
    preparation_time: Optional[int] = None

class Extra(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    price: float
    restaurant_id: str
    available: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ExtraCreate(BaseModel):
    name: str
    price: float
    available: bool = True

class Order(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order_number: str
    customer_name: str
    customer_whatsapp: str
    restaurant_id: str
    items: List[dict]  # List of cart items with quantities and extras
    subtotal: float
    delivery_fee: float
    total: float
    delivery_type: str  # 'delivery' or 'pickup'
    delivery_address: Optional[dict] = None
    payment_method: str
    payment_details: Optional[dict] = None  # For change amount, pix key, etc.
    observations: Optional[str] = None
    status: str = "pending"  # pending, accepted, preparing, ready, completed, cancelled
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    customer_name: str
    customer_whatsapp: str
    items: List[dict]
    subtotal: float
    delivery_fee: float
    total: float
    delivery_type: str
    delivery_address: Optional[dict] = None
    payment_method: str
    payment_details: Optional[dict] = None
    observations: Optional[str] = None

class OrderStatusUpdate(BaseModel):
    status: str

class Token(BaseModel):
    access_token: str
    token_type: str
    restaurant: Restaurant
    user: User

class DashboardStats(BaseModel):
    today_orders: int
    today_revenue: float
    active_products: int
    pending_orders: int

# Utility functions
def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def extract_subdomain(request: Request) -> Optional[str]:
    host = request.headers.get("host", "")
    # Extract subdomain from host (e.g., restaurant1.menumanager.com -> restaurant1)
    
    # For development/preview environments, skip subdomain validation
    if "preview.emergentagent.com" in host or "localhost" in host:
        return None  # Skip subdomain validation in dev/preview
    
    if "." in host:
        parts = host.split(".")
        if len(parts) >= 3:  # subdomain.domain.com
            return parts[0]
    return None

async def get_current_user(request: Request, credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        restaurant_id: str = payload.get("restaurant_id")
        if user_id is None or restaurant_id is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"id": user_id, "active": True})
    if user is None:
        raise credentials_exception
    
    # Verify subdomain matches user's restaurant
    subdomain = extract_subdomain(request)
    if subdomain:
        restaurant = await db.restaurants.find_one({"id": restaurant_id, "subdomain": subdomain})
        if restaurant is None:
            raise HTTPException(status_code=403, detail="Access denied for this subdomain")
    
    return User(**user)

async def get_current_restaurant(current_user: User = Depends(get_current_user)):
    restaurant = await db.restaurants.find_one({"id": current_user.restaurant_id})
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return Restaurant(**restaurant)

# Authentication Routes
@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    # Validate subdomain format
    if not re.match(r'^[a-zA-Z0-9][a-zA-Z0-9-]*[a-zA-Z0-9]$', user_data.restaurant_subdomain):
        raise HTTPException(status_code=400, detail="Invalid subdomain format")
    
    # Check if email already exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Check if subdomain already exists
    existing_restaurant = await db.restaurants.find_one({"subdomain": user_data.restaurant_subdomain})
    if existing_restaurant:
        raise HTTPException(status_code=400, detail="Subdomain already taken")
    
    # Create restaurant
    restaurant_data = RestaurantCreate(
        name=user_data.restaurant_name,
        subdomain=user_data.restaurant_subdomain,
        email=user_data.email,
        phone=user_data.restaurant_phone,
        address=user_data.restaurant_address
    )
    restaurant = Restaurant(**restaurant_data.dict())
    await db.restaurants.insert_one(restaurant.dict())
    
    # Create user
    hashed_password = get_password_hash(user_data.password)
    user = User(
        email=user_data.email,
        restaurant_id=restaurant.id
    )
    user_dict = user.dict()
    user_dict["password_hash"] = hashed_password
    await db.users.insert_one(user_dict)
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.id, "restaurant_id": restaurant.id},
        expires_delta=access_token_expires
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        restaurant=restaurant,
        user=user
    )

@api_router.post("/auth/login", response_model=Token)
async def login(request: Request, user_data: UserLogin):
    # Find user
    user_doc = await db.users.find_one({"email": user_data.email, "active": True})
    if not user_doc or not verify_password(user_data.password, user_doc.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    user = User(**user_doc)
    
    # Get restaurant
    restaurant_doc = await db.restaurants.find_one({"id": user.restaurant_id})
    if not restaurant_doc:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    restaurant = Restaurant(**restaurant_doc)
    
    # Verify subdomain if provided
    subdomain = extract_subdomain(request)
    if subdomain and subdomain != restaurant.subdomain:
        raise HTTPException(status_code=403, detail="Access denied for this subdomain")
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.id, "restaurant_id": restaurant.id},
        expires_delta=access_token_expires
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        restaurant=restaurant,
        user=user
    )

# Dashboard Routes
@api_router.get("/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats(current_restaurant: Restaurant = Depends(get_current_restaurant)):
    # For now, return mock data - will be replaced with real calculations
    return DashboardStats(
        today_orders=45,
        today_revenue=1250.80,
        active_products=24,
        pending_orders=8
    )

# Category Routes
@api_router.get("/categories", response_model=List[Category])
async def get_categories(current_restaurant: Restaurant = Depends(get_current_restaurant)):
    categories = await db.categories.find({"restaurant_id": current_restaurant.id}).to_list(1000)
    return [Category(**cat) for cat in categories]

@api_router.post("/categories", response_model=Category)
async def create_category(category_data: CategoryCreate, current_restaurant: Restaurant = Depends(get_current_restaurant)):
    category = Category(**category_data.dict(), restaurant_id=current_restaurant.id)
    await db.categories.insert_one(category.dict())
    return category

@api_router.put("/categories/{category_id}", response_model=Category)
async def update_category(category_id: str, category_data: CategoryCreate, current_restaurant: Restaurant = Depends(get_current_restaurant)):
    existing_category = await db.categories.find_one({"id": category_id, "restaurant_id": current_restaurant.id})
    if not existing_category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    update_data = category_data.dict()
    await db.categories.update_one({"id": category_id}, {"$set": update_data})
    
    updated_category = await db.categories.find_one({"id": category_id})
    return Category(**updated_category)

@api_router.delete("/categories/{category_id}")
async def delete_category(category_id: str, current_restaurant: Restaurant = Depends(get_current_restaurant)):
    result = await db.categories.delete_one({"id": category_id, "restaurant_id": current_restaurant.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"message": "Category deleted successfully"}

# Product Routes
@api_router.get("/products", response_model=List[Product])
async def get_products(current_restaurant: Restaurant = Depends(get_current_restaurant)):
    products = await db.products.find({"restaurant_id": current_restaurant.id}).to_list(1000)
    return [Product(**prod) for prod in products]

@api_router.post("/products", response_model=Product)
async def create_product(product_data: ProductCreate, current_restaurant: Restaurant = Depends(get_current_restaurant)):
    # Verify category exists
    category = await db.categories.find_one({"id": product_data.category_id, "restaurant_id": current_restaurant.id})
    if not category:
        raise HTTPException(status_code=400, detail="Category not found")
    
    product = Product(**product_data.dict(), restaurant_id=current_restaurant.id)
    await db.products.insert_one(product.dict())
    return product

@api_router.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: str, product_data: ProductCreate, current_restaurant: Restaurant = Depends(get_current_restaurant)):
    existing_product = await db.products.find_one({"id": product_id, "restaurant_id": current_restaurant.id})
    if not existing_product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Verify category exists if category_id is being updated
    if product_data.category_id:
        category = await db.categories.find_one({"id": product_data.category_id, "restaurant_id": current_restaurant.id})
        if not category:
            raise HTTPException(status_code=400, detail="Category not found")
    
    update_data = product_data.dict()
    await db.products.update_one({"id": product_id}, {"$set": update_data})
    
    updated_product = await db.products.find_one({"id": product_id})
    return Product(**updated_product)

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, current_restaurant: Restaurant = Depends(get_current_restaurant)):
    result = await db.products.delete_one({"id": product_id, "restaurant_id": current_restaurant.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted successfully"}

# Extra Routes
@api_router.get("/extras", response_model=List[Extra])
async def get_extras(current_restaurant: Restaurant = Depends(get_current_restaurant)):
    extras = await db.extras.find({"restaurant_id": current_restaurant.id}).to_list(1000)
    return [Extra(**extra) for extra in extras]

@api_router.post("/extras", response_model=Extra)
async def create_extra(extra_data: ExtraCreate, current_restaurant: Restaurant = Depends(get_current_restaurant)):
    extra = Extra(**extra_data.dict(), restaurant_id=current_restaurant.id)
    await db.extras.insert_one(extra.dict())
    return extra

@api_router.put("/extras/{extra_id}", response_model=Extra)
async def update_extra(extra_id: str, extra_data: ExtraCreate, current_restaurant: Restaurant = Depends(get_current_restaurant)):
    existing_extra = await db.extras.find_one({"id": extra_id, "restaurant_id": current_restaurant.id})
    if not existing_extra:
        raise HTTPException(status_code=404, detail="Extra not found")
    
    update_data = extra_data.dict()
    await db.extras.update_one({"id": extra_id}, {"$set": update_data})
    
    updated_extra = await db.extras.find_one({"id": extra_id})
    return Extra(**updated_extra)

@api_router.delete("/extras/{extra_id}")
async def delete_extra(extra_id: str, current_restaurant: Restaurant = Depends(get_current_restaurant)):
    result = await db.extras.delete_one({"id": extra_id, "restaurant_id": current_restaurant.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Extra not found")
    return {"message": "Extra deleted successfully"}

# Order Routes
@api_router.get("/orders", response_model=List[Order])
async def get_orders(current_restaurant: Restaurant = Depends(get_current_restaurant)):
    orders = await db.orders.find({"restaurant_id": current_restaurant.id}).sort("created_at", -1).to_list(1000)
    return [Order(**order) for order in orders]

@api_router.post("/orders", response_model=Order)
async def create_order(order_data: OrderCreate, current_restaurant: Restaurant = Depends(get_current_restaurant)):
    # Generate order number
    order_count = await db.orders.count_documents({"restaurant_id": current_restaurant.id})
    order_number = f"#{str(order_count + 1).zfill(4)}"
    
    order = Order(
        **order_data.dict(),
        order_number=order_number,
        restaurant_id=current_restaurant.id
    )
    await db.orders.insert_one(order.dict())
    return order

@api_router.put("/orders/{order_id}/status", response_model=Order)
async def update_order_status(order_id: str, status_update: OrderStatusUpdate, current_restaurant: Restaurant = Depends(get_current_restaurant)):
    # Validate status
    valid_statuses = ["pending", "accepted", "preparing", "ready", "completed", "cancelled"]
    if status_update.status not in valid_statuses:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    # Update order
    update_data = {
        "status": status_update.status,
        "updated_at": datetime.now(timezone.utc)
    }
    
    result = await db.orders.update_one(
        {"id": order_id, "restaurant_id": current_restaurant.id},
        {"$set": update_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    
    updated_order = await db.orders.find_one({"id": order_id})
    return Order(**updated_order)

@api_router.get("/orders/stats")
async def get_orders_stats(current_restaurant: Restaurant = Depends(get_current_restaurant)):
    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    
    # Count orders by status for today
    pending_count = await db.orders.count_documents({
        "restaurant_id": current_restaurant.id,
        "status": "pending",
        "created_at": {"$gte": today}
    })
    
    preparing_count = await db.orders.count_documents({
        "restaurant_id": current_restaurant.id,
        "status": {"$in": ["accepted", "preparing"]},
        "created_at": {"$gte": today}
    })
    
    ready_count = await db.orders.count_documents({
        "restaurant_id": current_restaurant.id,
        "status": "ready",
        "created_at": {"$gte": today}
    })
    
    completed_count = await db.orders.count_documents({
        "restaurant_id": current_restaurant.id,
        "status": "completed",
        "created_at": {"$gte": today}
    })
    
    return {
        "pending": pending_count,
        "preparing": preparing_count,
        "ready": ready_count,
        "completed": completed_count
    }

# Public Order Creation (for digital menu)
@api_router.post("/public/orders")
async def create_public_order(order_data: OrderCreate):
    # For demo purposes, we'll assign to a demo restaurant
    # In production, you'd extract restaurant from subdomain or other identifier
    demo_restaurant = await db.restaurants.find_one({"subdomain": "demo"})
    if not demo_restaurant:
        # Create demo restaurant if doesn't exist
        demo_restaurant_data = Restaurant(
            name="Demo Restaurant",
            subdomain="demo",
            email="demo@example.com"
        )
        await db.restaurants.insert_one(demo_restaurant_data.dict())
        demo_restaurant = demo_restaurant_data.dict()
    
    # Generate order number
    order_count = await db.orders.count_documents({"restaurant_id": demo_restaurant["id"]})
    order_number = f"#{str(order_count + 1).zfill(4)}"
    
    order = Order(
        **order_data.dict(),
        order_number=order_number,
        restaurant_id=demo_restaurant["id"]
    )
    
    order_dict = order.dict()
    # Convert datetime to ISO string for MongoDB
    if isinstance(order_dict.get('created_at'), datetime):
        order_dict['created_at'] = order_dict['created_at'].isoformat()
    if isinstance(order_dict.get('updated_at'), datetime):
        order_dict['updated_at'] = order_dict['updated_at'].isoformat()
    
    await db.orders.insert_one(order_dict)
    return {"success": True, "order_id": order.id, "order_number": order.order_number}

# Seed sample orders for demo
@api_router.post("/seed-orders")
async def seed_orders(current_restaurant: Restaurant = Depends(get_current_restaurant)):
    # Sample orders for demonstration
    sample_orders = [
        {
            "customer_name": "Maria Silva",
            "customer_whatsapp": "(11) 99988-7766",
            "items": [
                {
                    "id": 1,
                    "product_id": 1,
                    "name": "X-Burguer",
                    "price": 15.00,
                    "quantity": 2,
                    "extras": [{"name": "Adicione Cheddar", "price": 3.00, "quantity": 1}]
                }
            ],
            "subtotal": 33.00,
            "delivery_fee": 3.00,
            "total": 36.00,
            "delivery_type": "delivery",
            "delivery_address": {
                "street": "Rua das Flores",
                "number": "123",
                "neighborhood": "Centro",
                "complement": "Apto 45"
            },
            "payment_method": "money",
            "payment_details": {"needs_change": True, "change_amount": "50.00"},
            "observations": "Sem cebola",
            "status": "pending"
        },
        {
            "customer_name": "João Santos",
            "customer_whatsapp": "(11) 98877-6655",
            "items": [
                {
                    "id": 2,
                    "product_id": 2,
                    "name": "X-Salada",
                    "price": 18.00,
                    "quantity": 1,
                    "extras": []
                }
            ],
            "subtotal": 18.00,
            "delivery_fee": 0.00,
            "total": 18.00,
            "delivery_type": "pickup",
            "payment_method": "pix",
            "payment_details": {"pix_key": "38991504854"},
            "status": "preparing"
        },
        {
            "customer_name": "Ana Costa",
            "customer_whatsapp": "(11) 97766-5544",
            "items": [
                {
                    "id": 3,
                    "product_id": 4,
                    "name": "X-Bacon",
                    "price": 20.00,
                    "quantity": 1,
                    "extras": [
                        {"name": "Adicione Batata Palha", "price": 2.00, "quantity": 1},
                        {"name": "Adicione Maionese", "price": 1.00, "quantity": 1}
                    ]
                }
            ],
            "subtotal": 23.00,
            "delivery_fee": 3.00,
            "total": 26.00,
            "delivery_type": "delivery",
            "delivery_address": {
                "street": "Av. Principal",
                "number": "456",
                "neighborhood": "Jaraguá"
            },
            "payment_method": "card",
            "status": "ready"
        }
    ]
    
    created_orders = []
    for order_data in sample_orders:
        # Generate order number
        order_count = await db.orders.count_documents({"restaurant_id": current_restaurant.id})
        order_number = f"#{str(order_count + len(created_orders) + 1).zfill(4)}"
        
        order = Order(
            **order_data,
            order_number=order_number,
            restaurant_id=current_restaurant.id
        )
        
        order_dict = order.dict()
        # Convert datetime to ISO string for MongoDB
        if isinstance(order_dict.get('created_at'), datetime):
            order_dict['created_at'] = order_dict['created_at'].isoformat()
        if isinstance(order_dict.get('updated_at'), datetime):
            order_dict['updated_at'] = order_dict['updated_at'].isoformat()
            
        await db.orders.insert_one(order_dict)
        created_orders.append(order)
    
    return {"message": f"Created {len(created_orders)} sample orders", "orders": [o.order_number for o in created_orders]}

# Test route
@api_router.get("/")
async def root():
    return {"message": "MenuManager API is running"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()