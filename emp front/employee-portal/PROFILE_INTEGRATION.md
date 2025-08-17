# Profile Integration Guide

## Overview
The Profile page is now fully integrated with your backend API at `http://localhost:3000/empprofile`.

## API Integration Details

### Profile Endpoint
- **URL**: `http://localhost:3000/empprofile`
- **Method**: POST
- **Request Body**:
  ```json
  {
    "Pernr": "00000001",
    "Password": "123"
  }
  ```

### Response Format
```json
[
  {
    "__metadata": {
      "id": "http://azktlds5cp.kcloud.com:8000/sap/opu/odata/SAP/ZEMP_PORTAL_SRV_02/ZEMP_PROFILESet('00000001')",
      "uri": "http://azktlds5cp.kcloud.com:8000/sap/opu/odata/SAP/ZEMP_PORTAL_SRV_02/ZEMP_PROFILESet('00000001')",
      "type": "ZEMP_PORTAL_SRV_02.ZEMP_PROFILE"
    },
    "Pernr": "00000001",
    "Fname": "TEST 2",
    "Lname": "TEST 2",
    "Gender": "2",
    "Address": "",
    "City": "ARE",
    "State": "",
    "Country": "SA",
    "Nationality": "AT0",
    "CompanyCode": "",
    "CostCenter": "99999999",
    "JobPosition": "00000000",
    "Job": "00000000"
  }
]
```

## Features Implemented

### 1. Enhanced AuthService
- Added `getProfile()` method to fetch employee profile data
- Handles API calls with proper error handling
- Uses current user's Pernr from login session

### 2. Updated Profile Component
- **Real Data Integration**: Fetches actual employee data from SAP backend
- **Loading States**: Shows spinner while loading data
- **Error Handling**: Displays error messages with retry functionality
- **Rich UI**: Modern, responsive design with sections for different data types

### 3. Profile UI Features
- **Avatar**: Shows employee initials in a circular avatar
- **Header Section**: Displays employee name and ID prominently
- **Organized Sections**:
  - Personal Information (Name, Gender, Nationality)
  - Address Information (Address, City, State, Country)
  - Company Information (Company Code, Cost Center, Job Position, Job)
- **Data Handling**: Shows "Not Available" for empty fields
- **Gender Display**: Converts numeric gender codes (1=Male, 2=Female)

### 4. Responsive Design
- Mobile-friendly layout
- Adapts to different screen sizes
- Touch-friendly buttons and interactions

## Data Mapping

| Field | Description | Example |
|-------|-------------|---------|
| Pernr | Employee ID | 00000001 |
| Fname | First Name | TEST 2 |
| Lname | Last Name | TEST 2 |
| Gender | Gender Code (1=Male, 2=Female) | 2 |
| Address | Street Address | (empty) |
| City | City | ARE |
| State | State/Province | (empty) |
| Country | Country Code | SA |
| Nationality | Nationality Code | AT0 |
| CompanyCode | Company Code | (empty) |
| CostCenter | Cost Center | 99999999 |
| JobPosition | Job Position Code | 00000000 |
| Job | Job Code | 00000000 |

## Testing Instructions

### 1. Start Backend Server
```bash
cd "D:\kaar portals\employee portal\employee backend"
node index.js
```

### 2. Start Angular App
```bash
cd "D:\kaar portals\employee portal\emp front\employee-portal"
ng serve --port 4201
```

### 3. Test Profile
1. Login with Pernr: `00000001` and Password: `123`
2. Navigate to Profile from the home page
3. Verify real data is displayed:
   - Name: TEST 2 TEST 2
   - Gender: Female
   - City: ARE
   - Country: SA
   - etc.

## Expected Behavior

### Successful Load
- Profile loads with real employee data
- All sections show appropriate information
- Avatar shows employee initials
- "Not Available" shown for empty fields

### Error Scenarios
- Network error: Shows error message with retry button
- API error: Shows error message with retry button
- No data: Shows "Not Available" for all fields

## Next Steps
The profile integration is complete and working. You can now:
1. Test with different employee IDs
2. Integrate leave request functionality
3. Integrate payslip functionality
4. Add more profile fields as needed

## Notes
- The current implementation uses a hardcoded password "123" for the profile API call
- All data is fetched fresh each time the profile page is loaded
- The design follows modern UI principles with proper loading and error states
