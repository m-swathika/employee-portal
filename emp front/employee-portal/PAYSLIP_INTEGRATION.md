# Payslip Integration Guide

## Overview
The Payslip page is now fully integrated with your backend API for both display and email functionality.

## API Integration Details

### 1. Payslip Display Endpoint
- **URL**: `http://localhost:3000/emppayslip`
- **Method**: POST
- **Request Body**:
  ```json
  {
    "Pernr": "00000001",
    "Password": "123"
  }
  ```

### 2. Payslip Email Endpoint  
- **URL**: `http://localhost:3000/emppayslip-pdf`
- **Method**: POST
- **Request Body**:
  ```json
  {
    "Pernr": "00000001",
    "Email": "user@example.com"
  }
  ```

### Response Format (Display)
```json
[
  {
    "__metadata": {
      "id": "http://azktlds5cp.kcloud.com:8000/sap/opu/odata/SAP/ZEMP_PORTAL_SRV_02/ZEMP_PAYSLIP_DISPSet('00000001')",
      "uri": "http://azktlds5cp.kcloud.com:8000/sap/opu/odata/SAP/ZEMP_PORTAL_SRV_02/ZEMP_PAYSLIP_DISPSet('00000001')",
      "type": "ZEMP_PORTAL_SRV_02.ZEMP_PAYSLIP_DISP"
    },
    "EmpId": "00000001",
    "CompanyCode": "AT01",
    "CostCenter": "GEXX-20XX",
    "Stell": "00000000",
    "Name": "TEST 2",
    "Gender": "2",
    "Nationality": "SA",
    "PscaleGroup": "03",
    "PsLevel": "02",
    "Amount": "0.00",
    "WageType": "M020",
    "CurrencyKey": "EUR",
    "WorkingHours": "167.00"
  }
]
```

## Features Implemented

### 1. Enhanced AuthService
- Added `getPayslip()` method to fetch payslip data
- Added `emailPayslip(email)` method to send PDF via email
- Proper error handling with specific error messages
- Uses current user's Pernr from login session

### 2. Updated Payslip Component
- **Real Data Integration**: Fetches actual payslip data from SAP backend
- **Professional UI**: Modern payslip layout with multiple sections
- **Email Functionality**: Send payslip PDF to any email address
- **Loading States**: Shows spinner while loading data or sending email
- **Error Handling**: Displays error messages with retry functionality

### 3. Payslip UI Features
- **Header Section**: Company branding and payslip management controls
- **Email Form**: Modal form to enter email address for PDF delivery
- **Payslip Layout**: Professional payslip design with:
  - Employee Information (ID, Name, Gender, Nationality, Company Code, Cost Center)
  - Payroll Details (Pay Scale Group/Level, Position, Wage Type)
  - Salary Information (Base Amount, Working Hours, Currency)
  - Footer with disclaimer and generation date
- **No Data Handling**: Shows friendly message when no payslip data available
- **Responsive Design**: Works on all screen sizes
- **Print Ready**: Optimized for printing

### 4. Email Integration
- **Email Validation**: Validates email format before sending
- **Success/Error Messages**: Clear feedback on email delivery status
- **Loading States**: Shows "Sending..." while processing
- **Auto-close**: Email form closes automatically after successful send

## Data Mapping

| Field | Description | Example |
|-------|-------------|---------|
| EmpId | Employee ID | 00000001 |
| Name | Employee Name | TEST 2 |
| Gender | Gender Code (1=Male, 2=Female) | 2 |
| Nationality | Nationality Code | SA |
| CompanyCode | Company Code | AT01 |
| CostCenter | Cost Center | GEXX-20XX |
| Stell | Position/Stelle | 00000000 |
| PscaleGroup | Pay Scale Group | 03 |
| PsLevel | Pay Scale Level | 02 |
| Amount | Base Amount | 0.00 |
| WageType | Wage Type Code | M020 |
| CurrencyKey | Currency | EUR |
| WorkingHours | Working Hours | 167.00 |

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

### 3. Test Payslip Display
1. Login with Pernr: `00000001` and Password: `123`
2. Navigate to Payslip from the home page
3. Verify real data is displayed:
   - Employee: TEST 2
   - Gender: Female
   - Company Code: AT01
   - Working Hours: 167.0 hours
   - etc.

### 4. Test Email Functionality
1. On the payslip page, click "📧 Email Payslip"
2. Enter a valid email address
3. Click "Send Email"
4. Verify success message appears
5. Check the recipient's email for PDF attachment

## Expected Behavior

### Successful Payslip Load
- Payslip loads with real employee data
- All sections show appropriate information
- Professional payslip layout displayed
- Email button is available

### Successful Email Send
- Success message: "Payslip emailed successfully"
- Email form closes automatically
- PDF payslip delivered to specified email address

### Error Scenarios
- **No Data**: Shows "No Payslip Data Found" message
- **Email Validation**: Shows "Please enter a valid email address"
- **Email Service Error**: Shows specific error message with retry option
- **Network Error**: Shows connection error message

## Email Configuration
The backend uses nodemailer with Gmail service. Make sure your backend has:
- Valid Gmail credentials configured
- SMTP settings properly set up
- Email service enabled

## Notes
- The email functionality sends the payslip as a PDF attachment
- The PDF is generated by the SAP backend system
- All payslip data is fetched fresh each time the page is loaded
- The design is optimized for both screen viewing and printing
- Email validation ensures proper email format before sending

## Troubleshooting

### Email Not Sending
1. Check if backend is running on port 3000
2. Verify Gmail credentials in backend configuration
3. Check network connectivity
4. Review browser console for detailed error messages

### Payslip Data Not Loading
1. Verify backend is running and accessible
2. Check if employee ID exists in SAP system
3. Verify SAP OData service is responding
4. Check browser console for API errors

### Display Issues
1. Clear browser cache
2. Check for console errors
3. Verify CSS is loading properly
4. Test on different browsers/devices
