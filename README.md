# Employee Portal - Angular Application

A modern, responsive employee portal built with Angular featuring a purple and white theme. This application provides employees with easy access to their profile information, leave requests, and payslips.

## Features

### 🎨 Design & Theme
- **Purple and White Theme**: Consistent purple (#6B46C1) and white color scheme throughout the application
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Modern UI**: Clean, professional interface with smooth animations and transitions

### 🔐 Authentication
- **Login Page**: Secure login with email and password validation
- **Session Management**: Local storage-based authentication state
- **Auto-redirect**: Unauthorized users are redirected to login page

### 📊 Dashboard (Home)
- **Welcome Screen**: Personalized greeting with user information
- **Quick Stats**: Overview of leave balance, monthly pay, and pending requests
- **Recent Activity**: Timeline of recent actions and updates
- **Sidebar Navigation**: Easy access to all portal features

### 👤 Employee Profile
- **Personal Information**: Complete employee details including contact information
- **Employment Details**: Job title, department, manager, and employment status
- **Emergency Contact**: Emergency contact information
- **Professional Layout**: Clean, organized display of all information

### 📅 Leave Request Management
- **Leave Balance Overview**: Visual display of available leave types and balances
- **Request Form**: Comprehensive form for submitting new leave requests
- **Leave Types**: Support for annual, sick, personal, maternity, and paternity leave
- **Leave History**: Complete history of all leave requests with status tracking
- **Form Validation**: Real-time validation and error handling

### 💰 Pay Slip Management
- **Pay Period Selection**: Dropdown to select different pay periods
- **Detailed Payslip**: Complete breakdown of earnings and deductions
- **Professional Format**: Company-branded payslip layout
- **Pay History**: Historical view of all previous payslips
- **PDF Download**: Option to download payslips (placeholder for PDF generation)

### 🧭 Navigation
- **Consistent Sidebar**: Logo and navigation menu on all pages except login
- **Back Buttons**: Easy navigation back to dashboard from all pages
- **Active State**: Visual indication of current page in navigation
- **Logout Functionality**: Secure logout with session cleanup

## Technical Stack

- **Framework**: Angular 17 (Standalone Components)
- **Styling**: SCSS with CSS Custom Properties
- **Routing**: Angular Router with lazy loading support
- **State Management**: Local Storage for session management
- **Icons**: Emoji icons for simplicity (can be replaced with icon libraries)
- **Responsive**: CSS Grid and Flexbox for responsive layouts

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── login/           # Login page component
│   │   ├── home/            # Dashboard/home component
│   │   ├── employee-profile/ # Employee profile component
│   │   ├── leave-request/   # Leave management component
│   │   └── payslip/         # Pay slip component
│   ├── app.routes.ts        # Application routing
│   ├── app.ts              # Main app component
│   └── app.config.ts       # App configuration
├── assets/
│   └── logo.svg            # Application logo
└── styles.scss             # Global styles and theme
```

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- Angular CLI (v17 or higher)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd employee-portal-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   ng serve
   ```

4. **Open your browser**
   Navigate to `http://localhost:4200`

### Building for Production

```bash
ng build --configuration production
```

## Usage

### Login
- Use any email and password to login (demo mode)
- The application will remember your login state

### Navigation
- Use the sidebar to navigate between different sections
- Back buttons are available on all pages except login
- Logout button is available in the sidebar

### Features Demo
- **Profile**: View comprehensive employee information
- **Leave Request**: Submit new requests and view history
- **Pay Slip**: Select different pay periods and view detailed payslips

## Customization

### Theme Colors
The application uses CSS custom properties for easy theming. Main colors are defined in `src/styles.scss`:

```scss
:root {
  --primary-purple: #6B46C1;
  --primary-purple-dark: #553C9A;
  --primary-purple-light: #9F7AEA;
  --secondary-purple: #4C1D95;
  --white: #ffffff;
  // ... other colors
}
```

### Logo
Replace `src/assets/logo.svg` with your company logo. The logo appears in:
- Login page
- Sidebar header on all pages
- Circular logo design with shadow effects

### Data Integration
The application currently uses mock data. To integrate with real backend:

1. **Authentication**: Replace localStorage with proper JWT or session management
2. **API Services**: Create services for each component to fetch real data
3. **Error Handling**: Add proper error handling and loading states
4. **PDF Generation**: Implement actual PDF generation for payslips

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository. 