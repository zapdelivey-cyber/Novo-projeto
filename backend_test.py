import requests
import sys
from datetime import datetime
import json

class MenuManagerAPITester:
    def __init__(self, base_url="https://foodpanel-1.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.restaurant_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, message="", response_data=None):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}: PASSED")
        else:
            print(f"❌ {name}: FAILED - {message}")
        
        self.test_results.append({
            'name': name,
            'success': success,
            'message': message,
            'response_data': response_data
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        print(f"   Method: {method}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            print(f"   Status Code: {response.status_code}")
            
            success = response.status_code == expected_status
            response_data = None
            
            try:
                response_data = response.json()
                if success:
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
            except:
                if success:
                    print(f"   Response: {response.text[:200]}...")

            if success:
                self.log_test(name, True, response_data=response_data)
                return True, response_data
            else:
                error_msg = f"Expected {expected_status}, got {response.status_code}"
                if response_data:
                    error_msg += f" - {response_data.get('detail', '')}"
                self.log_test(name, False, error_msg, response_data)
                return False, response_data

        except Exception as e:
            error_msg = f"Request failed: {str(e)}"
            print(f"   Error: {error_msg}")
            self.log_test(name, False, error_msg)
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_login_existing_user(self):
        """Test login with existing credentials"""
        login_data = {
            "email": "teste@restaurante.com",
            "password": "senha123"
        }
        
        success, response = self.run_test(
            "Login Existing User",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and response:
            self.token = response.get('access_token')
            if response.get('restaurant'):
                self.restaurant_id = response['restaurant'].get('id')
            print(f"   Token obtained: {self.token[:20]}..." if self.token else "   No token received")
            print(f"   Restaurant ID: {self.restaurant_id}")
            return True
        return False

    def test_register_new_user(self):
        """Test registration with new user"""
        timestamp = datetime.now().strftime('%H%M%S')
        register_data = {
            "email": f"test_{timestamp}@example.com",
            "password": "testpass123",
            "restaurant_name": f"Test Restaurant {timestamp}",
            "restaurant_subdomain": f"test{timestamp}"
        }
        
        success, response = self.run_test(
            "Register New User",
            "POST",
            "auth/register",
            200,
            data=register_data
        )
        
        return success

    def test_dashboard_stats(self):
        """Test dashboard stats endpoint"""
        if not self.token:
            self.log_test("Dashboard Stats", False, "No authentication token available")
            return False
            
        return self.run_test(
            "Dashboard Stats",
            "GET",
            "dashboard/stats",
            200
        )[0]

    def test_categories_crud(self):
        """Test categories CRUD operations"""
        if not self.token:
            self.log_test("Categories CRUD", False, "No authentication token available")
            return False

        # Get categories
        success, _ = self.run_test("Get Categories", "GET", "categories", 200)
        if not success:
            return False

        # Create category
        category_data = {
            "name": "Test Category",
            "description": "Test category description",
            "color": "#FF5733"
        }
        
        success, response = self.run_test(
            "Create Category",
            "POST",
            "categories",
            200,
            data=category_data
        )
        
        if success and response:
            category_id = response.get('id')
            
            # Update category
            update_data = {
                "name": "Updated Test Category",
                "description": "Updated description",
                "color": "#33FF57"
            }
            
            success, _ = self.run_test(
                "Update Category",
                "PUT",
                f"categories/{category_id}",
                200,
                data=update_data
            )
            
            if success:
                # Delete category
                success, _ = self.run_test(
                    "Delete Category",
                    "DELETE",
                    f"categories/{category_id}",
                    200
                )
                return success
        
        return False

    def test_products_crud(self):
        """Test products CRUD operations"""
        if not self.token:
            self.log_test("Products CRUD", False, "No authentication token available")
            return False

        # First create a category for the product
        category_data = {
            "name": "Test Product Category",
            "description": "Category for testing products"
        }
        
        success, category_response = self.run_test(
            "Create Category for Product",
            "POST",
            "categories",
            200,
            data=category_data
        )
        
        if not success or not category_response:
            return False
            
        category_id = category_response.get('id')

        # Get products
        success, _ = self.run_test("Get Products", "GET", "products", 200)
        if not success:
            return False

        # Create product
        product_data = {
            "name": "Test Product",
            "description": "Test product description",
            "price": 15.99,
            "category_id": category_id,
            "available": True
        }
        
        success, response = self.run_test(
            "Create Product",
            "POST",
            "products",
            200,
            data=product_data
        )
        
        if success and response:
            product_id = response.get('id')
            
            # Update product
            update_data = {
                "name": "Updated Test Product",
                "description": "Updated description",
                "price": 19.99,
                "category_id": category_id,
                "available": True
            }
            
            success, _ = self.run_test(
                "Update Product",
                "PUT",
                f"products/{product_id}",
                200,
                data=update_data
            )
            
            if success:
                # Delete product
                success, _ = self.run_test(
                    "Delete Product",
                    "DELETE",
                    f"products/{product_id}",
                    200
                )
                
                # Clean up category
                self.run_test(
                    "Delete Test Category",
                    "DELETE",
                    f"categories/{category_id}",
                    200
                )
                
                return success
        
        return False

    def test_extras_crud(self):
        """Test extras CRUD operations"""
        if not self.token:
            self.log_test("Extras CRUD", False, "No authentication token available")
            return False

        # Get extras
        success, _ = self.run_test("Get Extras", "GET", "extras", 200)
        if not success:
            return False

        # Create extra
        extra_data = {
            "name": "Test Extra",
            "price": 2.50,
            "available": True
        }
        
        success, response = self.run_test(
            "Create Extra",
            "POST",
            "extras",
            200,
            data=extra_data
        )
        
        if success and response:
            extra_id = response.get('id')
            
            # Update extra
            update_data = {
                "name": "Updated Test Extra",
                "price": 3.50,
                "available": True
            }
            
            success, _ = self.run_test(
                "Update Extra",
                "PUT",
                f"extras/{extra_id}",
                200,
                data=update_data
            )
            
            if success:
                # Delete extra
                success, _ = self.run_test(
                    "Delete Extra",
                    "DELETE",
                    f"extras/{extra_id}",
                    200
                )
                return success
        
        return False

    def test_orders_crud(self):
        """Test orders CRUD operations"""
        if not self.token:
            self.log_test("Orders CRUD", False, "No authentication token available")
            return False

        # Get orders
        success, orders_response = self.run_test("Get Orders", "GET", "orders", 200)
        if not success:
            return False

        # Create order
        order_data = {
            "customer_name": "João Silva",
            "customer_whatsapp": "(11) 99999-8888",
            "items": [
                {
                    "id": 1,
                    "product_id": "test-product-1",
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
            "observations": "Sem cebola"
        }
        
        success, response = self.run_test(
            "Create Order",
            "POST",
            "orders",
            200,
            data=order_data
        )
        
        if success and response:
            order_id = response.get('id')
            print(f"   Created order ID: {order_id}")
            print(f"   Order number: {response.get('order_number')}")
            
            # Test status update
            status_update = {"status": "accepted"}
            success, _ = self.run_test(
                "Update Order Status to Accepted",
                "PUT",
                f"orders/{order_id}/status",
                200,
                data=status_update
            )
            
            if success:
                # Test another status update
                status_update = {"status": "preparing"}
                success, _ = self.run_test(
                    "Update Order Status to Preparing",
                    "PUT",
                    f"orders/{order_id}/status",
                    200,
                    data=status_update
                )
                
                if success:
                    # Test final status update
                    status_update = {"status": "ready"}
                    success, _ = self.run_test(
                        "Update Order Status to Ready",
                        "PUT",
                        f"orders/{order_id}/status",
                        200,
                        data=status_update
                    )
                    return success
        
        return False

    def test_orders_stats(self):
        """Test orders statistics endpoint"""
        if not self.token:
            self.log_test("Orders Stats", False, "No authentication token available")
            return False
            
        success, response = self.run_test(
            "Get Orders Stats",
            "GET",
            "orders/stats",
            200
        )
        
        if success and response:
            print(f"   Stats: Pending={response.get('pending')}, Preparing={response.get('preparing')}, Ready={response.get('ready')}, Completed={response.get('completed')}")
            return True
        
        return False

    def test_seed_orders(self):
        """Test seed orders endpoint"""
        if not self.token:
            self.log_test("Seed Orders", False, "No authentication token available")
            return False
            
        success, response = self.run_test(
            "Seed Sample Orders",
            "POST",
            "seed-orders",
            200
        )
        
        if success and response:
            print(f"   Created orders: {response.get('orders', [])}")
            return True
        
        return False

    def test_public_order_creation(self):
        """Test public order creation (for digital menu)"""
        order_data = {
            "customer_name": "Maria Santos",
            "customer_whatsapp": "(11) 98765-4321",
            "items": [
                {
                    "id": 1,
                    "product_id": "menu-product-1",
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
            "payment_details": {"pix_key": "38991504854"}
        }
        
        success, response = self.run_test(
            "Create Public Order (Digital Menu)",
            "POST",
            "public/orders",
            200,
            data=order_data
        )
        
        if success and response:
            print(f"   Public order created: {response.get('order_number')}")
            print(f"   Order ID: {response.get('order_id')}")
            return True
        
        return False

    def print_summary(self):
        """Print test summary"""
        print(f"\n{'='*60}")
        print(f"📊 TEST SUMMARY")
        print(f"{'='*60}")
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%" if self.tests_run > 0 else "0%")
        
        # Print failed tests
        failed_tests = [test for test in self.test_results if not test['success']]
        if failed_tests:
            print(f"\n❌ FAILED TESTS:")
            for test in failed_tests:
                print(f"   • {test['name']}: {test['message']}")
        
        print(f"\n{'='*60}")
        return self.tests_passed == self.tests_run

def main():
    print("🚀 Starting MenuManager API Tests")
    print("=" * 60)
    
    tester = MenuManagerAPITester()
    
    # Test sequence
    print("\n📡 Testing API Connectivity...")
    tester.test_root_endpoint()
    
    print("\n🔐 Testing Authentication...")
    login_success = tester.test_login_existing_user()
    
    if login_success:
        print("\n📊 Testing Dashboard...")
        tester.test_dashboard_stats()
        
        print("\n📂 Testing Categories CRUD...")
        tester.test_categories_crud()
        
        print("\n🍔 Testing Products CRUD...")
        tester.test_products_crud()
        
        print("\n➕ Testing Extras CRUD...")
        tester.test_extras_crud()
        
        print("\n📦 Testing Orders System...")
        tester.test_orders_crud()
        
        print("\n📊 Testing Orders Statistics...")
        tester.test_orders_stats()
        
        print("\n🌱 Testing Seed Orders...")
        tester.test_seed_orders()
        
        print("\n🌐 Testing Public Order Creation...")
        tester.test_public_order_creation()
    else:
        print("\n⚠️  Login failed, testing registration...")
        tester.test_register_new_user()
    
    # Print final summary
    all_passed = tester.print_summary()
    
    return 0 if all_passed else 1

if __name__ == "__main__":
    sys.exit(main())