# How to Run the MACRS AI Backend

This document provides instructions on how to start the backend for the MACRS AI application. The backend is built using **FastAPI** and uses a virtual environment for its dependencies.

## Prerequisites
- **Python 3.8+** installed on your system.
- An overarching **MongoDB** database instance (credentials should be configured properly in the `.env` file).

## Steps to Run the Backend

1. **Open a terminal** and navigate to the `backend` directory:
   ```bash
   cd c:\Users\muham\Desktop\MACRS\backend
   ```
   *(Or simply open the terminal at your `backend` folder.)*

2. **Activate the virtual environment**:
   - On **Windows** (PowerShell/Command Prompt):
     ```bash
     .\venv\Scripts\activate
     ```
   - On **macOS/Linux**:
     ```bash
     source venv/bin/activate
     ```

3. **Install the dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Verify Environment Variables**:
   Make sure you have a `.env` file in the `backend` directory with all the required environment variables (such as your MongoDB connection string and API keys).

5. **Run the FastAPI Development Server**:
   Start the application using `uvicorn` with the `--reload` flag for live reloads during development.
   
   > [!IMPORTANT]
   > Use the `--host 0.0.0.0` flag to allow your **mobile phone** to connect to the backend.
   
   ```bash
   uvicorn main:app --host 0.0.0.0 --reload
   ```
   For Website Backend Running 
   .\venv\Scripts\Activate.ps1
   uvicorn main:app --reload --port 8000

6. **Access the API**:

   *   **On your computer**:
       - Open: **[http://localhost:8000](http://localhost:8000)**
       - Swagger Documentation: **[http://localhost:8000/docs](http://localhost:8000/docs)**
       - Redoc Documentation: **[http://localhost:8000/redoc](http://localhost:8000/redoc)**

   *   **On your mobile phone (Expo Go)**:
       - Ensure your phone is on the **same Wi-Fi** as your computer.
       - The mobile app is configured to connect to: **http://192.168.100.114:8000**

## Troubleshooting

- **Port 8000 already in use**: If you see an error like `[Errno 10048]`, it means the backend is already running. Close any old terminals or restart the `uvicorn` process.
- **"This site can't be reached" (0.0.0.0)**: Do not type `0.0.0.0` into your browser. Instead, use `localhost` on your computer or your computer's local IP on your phone.

## Running Tests
To run the automated tests for the backend:
```bash
pytest
```
*(Make sure the virtual environment is activated before running tests.)*
