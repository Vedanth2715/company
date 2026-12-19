#!/usr/bin/env python
"""
Installation and Setup Script for Company Portal
Run this script to verify all dependencies are installed
"""

import sys
import subprocess
import os
from pathlib import Path

def print_header(text):
    print("\n" + "="*60)
    print(f"  {text}")
    print("="*60)

def check_python():
    """Check Python version"""
    print_header("Checking Python Version")
    version = sys.version_info
    if version.major < 3 or (version.major == 3 and version.minor < 8):
        print(f"❌ Python 3.8+ required. You have {version.major}.{version.minor}")
        return False
    print(f"✓ Python {version.major}.{version.minor} found")
    return True

def check_pip():
    """Check pip"""
    print_header("Checking pip")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "--version"])
        print("✓ pip is installed")
        return True
    except Exception as e:
        print(f"❌ pip check failed: {e}")
        return False

def check_nodejs():
    """Check Node.js and npm"""
    print_header("Checking Node.js")
    try:
        node_version = subprocess.check_output(["node", "--version"]).decode().strip()
        npm_version = subprocess.check_output(["npm", "--version"]).decode().strip()
        print(f"✓ Node.js {node_version} found")
        print(f"✓ npm {npm_version} found")
        return True
    except FileNotFoundError:
        print("❌ Node.js or npm not found. Please install from https://nodejs.org/")
        return False

def install_backend_deps():
    """Install backend dependencies"""
    print_header("Installing Backend Dependencies")
    backend_dir = Path("backend")
    if not backend_dir.exists():
        print("❌ Backend directory not found")
        return False
    
    try:
        os.chdir("backend")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
        print("✓ Backend dependencies installed")
        os.chdir("..")
        return True
    except Exception as e:
        print(f"❌ Error installing backend dependencies: {e}")
        os.chdir("..")
        return False

def install_frontend_deps():
    """Install frontend dependencies"""
    print_header("Installing Frontend Dependencies")
    frontend_dir = Path("frontend")
    if not frontend_dir.exists():
        print("❌ Frontend directory not found")
        return False
    
    try:
        os.chdir("frontend")
        subprocess.check_call(["npm", "install"])
        print("✓ Frontend dependencies installed")
        os.chdir("..")
        return True
    except Exception as e:
        print(f"❌ Error installing frontend dependencies: {e}")
        os.chdir("..")
        return False

def verify_structure():
    """Verify project structure"""
    print_header("Verifying Project Structure")
    
    required_files = [
        "backend/app.py",
        "backend/excel_exporter.py",
        "backend/requirements.txt",
        "frontend/package.json",
        "frontend/src/App.js",
        "frontend/src/api.js",
        "README.md"
    ]
    
    all_exist = True
    for file in required_files:
        path = Path(file)
        if path.exists():
            print(f"✓ {file}")
        else:
            print(f"❌ {file} NOT FOUND")
            all_exist = False
    
    return all_exist

def main():
    """Main setup function"""
    print("\n")
    print("╔" + "="*58 + "╗")
    print("║" + " "*15 + "COMPANY PORTAL - SETUP WIZARD" + " "*16 + "║")
    print("╚" + "="*58 + "╝")
    
    checks = [
        ("Project Structure", verify_structure),
        ("Python Version", check_python),
        ("pip", check_pip),
        ("Node.js", check_nodejs),
    ]
    
    results = {}
    for name, check_func in checks:
        results[name] = check_func()
    
    if not all(results.values()):
        print_header("⚠ Prerequisites Check Failed")
        print("Please install missing components and run again")
        return False
    
    print_header("✓ All Prerequisites Found")
    
    # Install dependencies
    print("\nInstalling dependencies... (this may take a few minutes)")
    
    if not install_backend_deps():
        return False
    
    if not install_frontend_deps():
        return False
    
    print_header("✓ Setup Complete!")
    print("\nNext Steps:")
    print("-" * 60)
    print("1. Terminal 1 - Start Backend:")
    print("   cd backend")
    print("   python app.py")
    print()
    print("2. Terminal 2 - Start Frontend:")
    print("   cd frontend")
    print("   npm start")
    print()
    print("3. Open browser to: http://localhost:3000")
    print()
    print("Test Credentials:")
    print("  Email: admin@test.com | Password: password123 | Role: Admin")
    print("  Email: employee@test.com | Password: password123 | Role: Employee")
    print()
    print("Documentation: See README.md and QUICKSTART.md")
    print("-" * 60)
    
    return True

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
