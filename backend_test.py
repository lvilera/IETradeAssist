import requests
import sys
import json
from datetime import datetime
import time

class ImportExportAPITester:
    def __init__(self, base_url="https://trade-wizard-58.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.user_data = None
        self.tests_run = 0
        self.tests_passed = 0
        self.session_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                if files:
                    # Remove Content-Type for file uploads
                    headers.pop('Content-Type', None)
                    response = requests.post(url, files=files, headers=headers, timeout=30)
                else:
                    response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json()
                except:
                    return success, response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:500]}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test basic health endpoints"""
        print("\n=== HEALTH CHECK TESTS ===")
        
        success1, _ = self.run_test("Root endpoint", "GET", "", 200)
        success2, _ = self.run_test("Health check", "GET", "health", 200)
        
        return success1 and success2

    def test_authentication(self):
        """Test user registration and login"""
        print("\n=== AUTHENTICATION TESTS ===")
        
        # Generate unique test user
        timestamp = datetime.now().strftime('%H%M%S')
        test_email = f"test_user_{timestamp}@example.com"
        test_password = "TestPass123!"
        test_name = f"Test User {timestamp}"
        
        # Test registration
        register_data = {
            "email": test_email,
            "name": test_name,
            "password": test_password,
            "language": "en"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=register_data
        )
        
        if not success:
            return False
            
        if 'access_token' in response:
            self.token = response['access_token']
            self.user_data = response['user']
            print(f"   Registered user: {self.user_data['name']} ({self.user_data['email']})")
        
        # Test login with same credentials
        login_data = {
            "email": test_email,
            "password": test_password
        }
        
        success2, response2 = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        # Test get current user
        success3, _ = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        
        return success and success2 and success3

    def test_ai_chat(self):
        """Test AI chat functionality"""
        print("\n=== AI CHAT TESTS ===")
        
        if not self.token:
            print("❌ Skipping chat tests - no authentication token")
            return False
        
        # Test chat message
        chat_data = {
            "message": "What is the HS code for cotton t-shirts?",
            "language": "en"
        }
        
        success, response = self.run_test(
            "Send Chat Message",
            "POST",
            "chat",
            200,
            data=chat_data
        )
        
        if success and 'session_id' in response:
            self.session_id = response['session_id']
            print(f"   Session ID: {self.session_id}")
            print(f"   Response preview: {response.get('response', '')[:100]}...")
        
        # Test chat history
        if self.session_id:
            success2, _ = self.run_test(
                "Get Chat History",
                "GET",
                f"chat/history/{self.session_id}",
                200
            )
        else:
            success2 = False
        
        # Test chat sessions
        success3, _ = self.run_test(
            "Get Chat Sessions",
            "GET",
            "chat/sessions",
            200
        )
        
        return success and success2 and success3

    def test_hs_code_lookup(self):
        """Test HS code lookup functionality"""
        print("\n=== HS CODE LOOKUP TESTS ===")
        
        if not self.token:
            print("❌ Skipping HS code tests - no authentication token")
            return False
        
        hs_data = {
            "product_description": "Cotton T-shirts for men",
            "language": "en"
        }
        
        success, response = self.run_test(
            "HS Code Lookup",
            "POST",
            "hs-code/lookup",
            200,
            data=hs_data
        )
        
        if success:
            print(f"   HS Code: {response.get('hs_code', 'N/A')}")
            print(f"   Category: {response.get('category', 'N/A')}")
        
        return success

    def test_incoterms(self):
        """Test Incoterms explanation functionality"""
        print("\n=== INCOTERMS TESTS ===")
        
        if not self.token:
            print("❌ Skipping Incoterms tests - no authentication token")
            return False
        
        incoterm_data = {
            "incoterm": "FOB",
            "origin_country": "China",
            "destination_country": "USA",
            "product_value": 10000.0,
            "language": "en"
        }
        
        success, response = self.run_test(
            "Incoterm Explanation",
            "POST",
            "incoterms/explain",
            200,
            data=incoterm_data
        )
        
        if success:
            print(f"   Incoterm: {response.get('incoterm', 'N/A')}")
            print(f"   Seller obligations: {len(response.get('seller_obligations', []))} items")
            print(f"   Buyer obligations: {len(response.get('buyer_obligations', []))} items")
        
        return success

    def test_freight_calculator(self):
        """Test freight calculation functionality"""
        print("\n=== FREIGHT CALCULATOR TESTS ===")
        
        if not self.token:
            print("❌ Skipping freight tests - no authentication token")
            return False
        
        freight_data = {
            "origin_port": "Shanghai",
            "destination_port": "Los Angeles",
            "weight_kg": 1000.0,
            "volume_m3": 10.0,
            "transport_mode": "sea",
            "incoterm": "FOB",
            "language": "en"
        }
        
        success, response = self.run_test(
            "Freight Calculation",
            "POST",
            "freight/calculate",
            200,
            data=freight_data
        )
        
        if success:
            print(f"   Estimated cost: {response.get('estimated_cost', 'N/A')} {response.get('currency', '')}")
            print(f"   Transit time: {response.get('transit_time_days', 'N/A')}")
        
        return success

    def test_document_analysis(self):
        """Test document analysis functionality"""
        print("\n=== DOCUMENT ANALYSIS TESTS ===")
        
        if not self.token:
            print("❌ Skipping document tests - no authentication token")
            return False
        
        # Create a test document
        test_content = """COMMERCIAL INVOICE
        
Seller: ABC Company Ltd
Address: 123 Export Street, Shanghai, China

Buyer: XYZ Import Corp
Address: 456 Import Ave, Los Angeles, USA

Invoice No: INV-2025-001
Date: January 15, 2025

Description: Cotton T-shirts, Men's, Size M-XL
Quantity: 1000 pieces
Unit Price: $5.00
Total Value: $5,000.00

HS Code: 6109.10.00
Country of Origin: China
"""
        
        files = {
            'file': ('test_invoice.txt', test_content, 'text/plain')
        }
        
        # Note: We need to pass language as form data for file uploads
        success, response = self.run_test(
            "Document Analysis",
            "POST",
            "documents/analyze?language=en",
            200,
            files=files
        )
        
        if success:
            print(f"   Document type: {response.get('document_type', 'N/A')}")
            print(f"   Key findings: {len(response.get('key_findings', []))} items")
        
        return success

    def test_document_templates(self):
        """Test document template generation"""
        print("\n=== DOCUMENT TEMPLATES TESTS ===")
        
        if not self.token:
            print("❌ Skipping template tests - no authentication token")
            return False
        
        template_data = {
            "template_type": "Commercial Invoice",
            "data": {
                "seller_name": "ABC Export Company",
                "buyer_name": "XYZ Import Corp",
                "product_description": "Cotton T-shirts",
                "quantity": "1000 pieces",
                "unit_price": "$5.00",
                "origin_country": "China",
                "destination_country": "USA"
            },
            "language": "en"
        }
        
        success, response = self.run_test(
            "Generate Document Template",
            "POST",
            "documents/generate-template",
            200,
            data=template_data
        )
        
        if success:
            print(f"   Template type: {response.get('template_type', 'N/A')}")
            print(f"   Template length: {len(response.get('template', ''))} characters")
        
        return success

    def test_saved_queries(self):
        """Test saved queries functionality"""
        print("\n=== SAVED QUERIES TESTS ===")
        
        if not self.token:
            print("❌ Skipping saved queries tests - no authentication token")
            return False
        
        # Create a test query
        query_data = {
            "query_type": "hs_code",
            "query_data": {"product_description": "Cotton T-shirts"},
            "response_data": {"hs_code": "6109.10.00"},
            "title": "Test HS Code Query"
        }
        
        success1, response1 = self.run_test(
            "Save Query",
            "POST",
            "saved-queries",
            200,
            data=query_data
        )
        
        # Get saved queries
        success2, response2 = self.run_test(
            "Get Saved Queries",
            "GET",
            "saved-queries",
            200
        )
        
        query_id = None
        if success1 and 'id' in response1:
            query_id = response1['id']
        
        # Delete the test query
        success3 = True
        if query_id:
            success3, _ = self.run_test(
                "Delete Saved Query",
                "DELETE",
                f"saved-queries/{query_id}",
                200
            )
        
        return success1 and success2 and success3

def main():
    print("🚀 Starting Import/Export API Tests")
    print("=" * 50)
    
    tester = ImportExportAPITester()
    
    # Run all tests
    results = []
    
    results.append(("Health Check", tester.test_health_check()))
    results.append(("Authentication", tester.test_authentication()))
    
    # Wait a bit for AI services to be ready
    print("\n⏳ Waiting 2 seconds for AI services...")
    time.sleep(2)
    
    results.append(("AI Chat", tester.test_ai_chat()))
    results.append(("HS Code Lookup", tester.test_hs_code_lookup()))
    results.append(("Incoterms", tester.test_incoterms()))
    results.append(("Freight Calculator", tester.test_freight_calculator()))
    results.append(("Document Analysis", tester.test_document_analysis()))
    results.append(("Document Templates", tester.test_document_templates()))
    results.append(("Saved Queries", tester.test_saved_queries()))
    
    # Print final results
    print("\n" + "=" * 50)
    print("📊 FINAL TEST RESULTS")
    print("=" * 50)
    
    for test_name, success in results:
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{test_name:<20} {status}")
    
    passed_tests = sum(1 for _, success in results if success)
    total_tests = len(results)
    
    print(f"\nOverall: {tester.tests_passed}/{tester.tests_run} individual tests passed")
    print(f"Test suites: {passed_tests}/{total_tests} suites passed")
    
    if passed_tests == total_tests:
        print("\n🎉 All backend tests passed!")
        return 0
    else:
        print(f"\n⚠️  {total_tests - passed_tests} test suite(s) failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())