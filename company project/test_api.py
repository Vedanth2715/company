import requests
import json

# Login
print("1. Testing login...")
r = requests.post('http://localhost:5000/api/auth/login', json={'email': 'admin@company.com', 'password': 'Admin@123'})
token = r.json()['access_token']
print(f"✓ Login successful, token obtained")

# Get employees
print("\n2. Testing /admin/employees...")
r = requests.get('http://localhost:5000/api/admin/employees', headers={'Authorization': f'Bearer {token}'})
print(f"Status: {r.status_code}")
data = r.json()
print(f"Number of employees: {len(data) if isinstance(data, list) else 'error'}")
if isinstance(data, list) and len(data) > 0:
    print(f"First employee: {data[0]}")

# Get employee details
if isinstance(data, list) and len(data) > 0:
    emp_id = data[0]['id']
    print(f"\n3. Testing /admin/employee/{emp_id}...")
    r = requests.get(f'http://localhost:5000/api/admin/employee/{emp_id}', headers={'Authorization': f'Bearer {token}'})
    print(f"Status: {r.status_code}")
    print(f"Response: {json.dumps(r.json(), indent=2)[:800]}")
