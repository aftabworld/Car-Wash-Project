# Demand and Capacity Riders Management System

A web-based application for managing riders and their availability status in real-time. This system provides a centralized platform for administrators to manage riders and for riders to update their availability status.

## Features

### For Administrators
- **Login System**: Secure authentication with admin credentials
- **Import Data**: Upload rider data from XLS/XLSX files
- **Add Rider**: Add new riders with complete information
- **Modify Rider**: Update existing rider information
- **Delete Rider**: Remove riders from the system
- **Export Data**: Download updated rider data in XLSX format
- **Status Management**: Book riders or mark them as available
- **Real-time Statistics**: View total riders, occupied riders, available riders, and riders available within 15 minutes
- **Notifications**: Receive email/SMS notifications when riders update their status

### For Riders
- **Login System**: Secure authentication with rider credentials
- **View Status**: See current booking status
- **Update Availability**: Mark themselves as "Available within 15 min" when booked
- **Dashboard Access**: View personal information and status

## Technology Stack

### Frontend
- HTML5
- CSS3 (with responsive design)
- Vanilla JavaScript (ES6+)

### Backend
- Node.js
- Express.js
- Body-parser
- CORS
- Multer (file uploads)
- XLSX (Excel file processing)

### Database
- In-memory database (JavaScript objects/arrays)

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

### Steps

1. **Clone or download the project**
   ```bash
   cd demand-capacity-riders
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```
   
   For development with auto-restart:
   ```bash
   npm run dev
   ```

4. **Access the application**
   Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## Usage

### Admin Login
- **Username**: `admin`
- **Password**: `admin`

### Rider Login
- **Username**: Rider ID or Rider Name (e.g., `R001` or `John Doe`)
- **Password**: `rider123` (default for all riders)

### Importing Rider Data

1. Click the **Import Data** button
2. Select an XLS/XLSX file with the following columns:
   - RiderId# (required)
   - Rider Name (required)
   - Address
   - Phone Number (required)
   - Joining Date
   - Monthy attendance
   - Remark

3. A sample CSV file (`sample_riders.csv`) is provided in the project root

### Status Color Indicators

- 🟢 **Green**: Rider is available
- 🔴 **Red**: Rider is booked
- 🟠 **Orange**: Rider will be available within 15 minutes

### Admin Workflow

1. **Book a Rider**:
   - Click the "Book" button under a rider's card
   - Rider receives a notification
   - Status changes to red (booked)

2. **Make Rider Available**:
   - Click the "Available" button under a rider's card
   - Status changes to green (available)

3. **Add New Rider**:
   - Click "Add Rider" button
   - Fill in the form with rider details
   - Submit to add the rider

4. **Modify Rider**:
   - Click "Modify Rider" button
   - Select the rider from the list
   - Update information and save

5. **Delete Rider**:
   - Click "Delete Rider" button
   - Select the rider from the list
   - Confirm deletion

6. **Export Data**:
   - Click "Export Data" button
   - XLSX file will be downloaded with current rider data

### Rider Workflow

1. **Login** with rider credentials
2. **View Status**: See if you're booked or available
3. **Update Availability**: When booked, click "Available within 15 min" button
   - Status changes to orange
   - Admin receives notification

## API Endpoints

### Authentication
- `POST /api/login` - User login
- `POST /api/logout` - User logout

### Riders Management
- `GET /api/riders` - Get all riders
- `GET /api/riders/:id` - Get single rider
- `POST /api/riders` - Add new rider
- `PUT /api/riders/:id` - Update rider
- `DELETE /api/riders/:id` - Delete rider
- `PATCH /api/riders/:id/status` - Update rider status

### Data Import/Export
- `POST /api/import` - Import riders from XLS file
- `GET /api/export` - Export riders to XLS file

### Statistics
- `GET /api/stats` - Get current statistics

## Project Structure

```
demand-capacity-riders/
├── public/
│   ├── login.html          # Login page
│   ├── login.js            # Login functionality
│   ├── dashboard.html      # Dashboard page
│   ├── dashboard.js        # Dashboard functionality
│   └── styles.css          # Application styles
├── uploads/                # Temporary file uploads (auto-created)
├── server.js               # Express server and API
├── package.json            # Project dependencies
├── sample_riders.csv       # Sample data template
└── README.md              # This file
```

## Notification System

The application includes a notification system that logs messages to the console. In a production environment, you can integrate:

- **SMS**: Twilio, AWS SNS, or similar services
- **Email**: SendGrid, Nodemailer, AWS SES, or similar services

The notification placeholders are in the `sendNotification()` function in `server.js`.

## Security Considerations

⚠️ **Important**: This is a demonstration application. For production use:

1. Implement proper password hashing (bcrypt)
2. Use JWT tokens with expiration
3. Add HTTPS/SSL encryption
4. Implement rate limiting
5. Add input validation and sanitization
6. Use environment variables for sensitive data
7. Implement proper session management
8. Add CSRF protection
9. Use a persistent database (MongoDB, PostgreSQL, etc.)

## Customization

### Changing Admin Credentials
Edit the `ADMIN_CREDENTIALS` object in `server.js`:
```javascript
const ADMIN_CREDENTIALS = {
  username: 'your_username',
  password: 'your_password',
  role: 'admin'
};
```

### Changing Rider Default Password
Edit the login check in `server.js`:
```javascript
if (rider && password === 'your_new_password') {
  // ...
}
```

### Changing Port
Edit the `PORT` constant in `server.js`:
```javascript
const PORT = 3000; // Change to your desired port
```

## Troubleshooting

### Port Already in Use
If port 3000 is already in use, change the port in `server.js` and update the API_BASE URL in `login.js` and `dashboard.js`.

### File Upload Issues
Ensure the `uploads/` directory has proper write permissions.

### CORS Issues
If accessing from a different domain, update the CORS configuration in `server.js`.

## Future Enhancements

- [ ] Real SMS/Email integration
- [ ] Persistent database (MongoDB/PostgreSQL)
- [ ] User role management
- [ ] Advanced filtering and search
- [ ] Rider performance analytics
- [ ] Mobile responsive improvements
- [ ] Real-time updates with WebSockets
- [ ] Rider scheduling system
- [ ] Multi-language support
- [ ] Dark mode

## License

This project is provided as-is for educational and demonstration purposes.

## Support

For issues or questions, please refer to the documentation or contact the development team.

---

**Version**: 1.0.0  
**Last Updated**: 2024