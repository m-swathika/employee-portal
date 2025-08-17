# Backend Integration Guide

## Overview
The Angular employee portal is now integrated with your backend API at `http://localhost:3000/emplogin`.

## API Integration Details

### Login Endpoint
- **URL**: `http://localhost:3000/emplogin`
- **Method**: POST
- **Request Body**:
  ```json
  {
    "Pernr": "00000001",
    "Password": "123"
  }
  ```

### Expected Response Format
```json
{
  "d": {
    "__metadata": {
      "id": "http://azktlds5cp.kcloud.com:8000/sap/opu/odata/SAP/ZEMP_PORTAL_SRV_02/ZEMP_LOGINSet(Pernr='00000001',Password='Login%20Successful')",
      "uri": "http://azktlds5cp.kcloud.com:8000/sap/opu/odata/SAP/ZEMP_PORTAL_SRV_02/ZEMP_LOGINSet(Pernr='00000001',Password='Login%20Successful')",
      "type": "ZEMP_PORTAL_SRV_02.ZEMP_LOGIN"
    },
    "Mandt": "",
    "Pernr": "00000001",
    "Password": "Login Successful"
  }
}
```

## Success Criteria
The login is considered successful when `response.d.Password === "Login Successful"`.

## Frontend Changes Made

### 1. Authentication Service (`src/app/services/auth.service.ts`)
- Handles HTTP calls to the backend
- Manages authentication state
- Stores user data in localStorage

### 2. Login Component Updates
- Changed field from "User ID" to "Employee ID (Pernr)"
- Added loading state during API calls
- Integrated with AuthService
- Better error handling

### 3. Home Component Updates
- Displays employee Pernr from API response
- Uses AuthService for logout

### 4. Auth Guard Updates
- Uses AuthService instead of localStorage directly
- Redirects to login if not authenticated

## Testing Instructions

### 1. Start Backend Server
Make sure your backend server is running on `http://localhost:3000`

### 2. Start Angular App
```bash
cd "D:\kaar portals\employee portal\emp front\employee-portal"
ng serve --port 4201
```

### 3. Test Login
1. Open `http://localhost:4201`
2. Enter Employee ID: `00000001`
3. Enter Password: `123`
4. Click Login

### 4. Expected Behavior
- On successful login (Password: "Login Successful" in response):
  - User is redirected to home page
  - Welcome message shows "Welcome, Employee 00000001"
  - User can navigate to Profile, Leave Request, Payslip
- On failed login:
  - Error message is displayed
  - User remains on login page

## CORS Configuration
Make sure your backend has CORS enabled for `http://localhost:4201` (or whatever port Angular runs on).

Add this to your backend if not already present:
```javascript
app.use(cors({
  origin: ['http://localhost:4200', 'http://localhost:4201'],
  credentials: true
}));
```

## Troubleshooting

### Connection Errors
- Verify backend is running on port 3000
- Check CORS configuration
- Verify network connectivity

### Authentication Issues
- Check the API response format matches expected structure
- Verify the "Login Successful" string in response
- Check browser console for detailed error messages
