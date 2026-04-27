# Quick Start Guide

## Installation & Setup (5 minutes)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start the Server
```bash
npm start
```

You should see:
```
Server is running on http://localhost:3000
Default admin credentials: username=admin, password=admin
```

### Step 3: Open the Application
Open your browser and go to:
```
http://localhost:3000
```

## First Time Usage

### 1. Login as Admin
- Username: `admin`
- Password: `admin`

### 2. Import Sample Data (Optional)
1. Click **Import Data** button
2. You can create an Excel file with these columns:
   - RiderId# (e.g., R001)
   - Rider Name (e.g., John Doe)
   - Address (e.g., 123 Main St)
   - Phone Number (e.g., +1234567890)
   - Joining Date (e.g., 2024-01-15)
   - Monthy attendance (e.g., 22)
   - Remark (e.g., Experienced rider)

Or use the provided `sample_riders.csv` as a template.

### 3. Add a Rider Manually
1. Click **Add Rider** button
2. Fill in the form:
   - Rider ID: `R001`
   - Rider Name: `John Doe`
   - Phone Number: `+1234567890`
   - Other fields are optional
3. Click **Add Rider**

### 4. Test Rider Booking
1. Find a rider card in the list
2. Click the **Book** button
3. Notice:
   - Status circle turns RED
   - Statistics update
   - Console shows notification sent to rider

### 5. Test Rider Login
1. Click **Logout**
2. Login with rider credentials:
   - Username: `R001` (or rider name)
   - Password: `rider123`
3. As a rider, you'll see:
   - Your status (if booked, circle is RED)
   - "Available within 15 min" button (if booked)

### 6. Test Rider Availability Update
1. As a rider (when booked), click **Available within 15 min**
2. Notice:
   - Status circle turns ORANGE
   - Console shows notification sent to admin

### 7. Test Admin Making Rider Available
1. Logout and login as admin
2. Find the rider with ORANGE status
3. Click **Available** button
4. Status circle turns GREEN

## Key Features to Test

### Admin Features
- ✅ Import riders from Excel
- ✅ Add new rider
- ✅ Modify rider information
- ✅ Delete rider
- ✅ Book rider (turns RED)
- ✅ Make rider available (turns GREEN)
- ✅ Export data to Excel
- ✅ View real-time statistics

### Rider Features
- ✅ View personal status
- ✅ Update availability to "within 15 min" (turns ORANGE)

## Status Colors

| Color | Status | Meaning |
|-------|--------|---------|
| 🟢 Green | Available | Rider is ready for booking |
| 🔴 Red | Booked | Rider is currently booked |
| 🟠 Orange | Available in 15 min | Rider will be available soon |

## Troubleshooting

### Port 3000 Already in Use
Change the port in `server.js`:
```javascript
const PORT = 3001; // or any available port
```

Then update the API URL in `login.js` and `dashboard.js`:
```javascript
const API_BASE = 'http://localhost:3001/api';
```

### Cannot Upload Files
Make sure the `uploads/` directory exists and has write permissions.

### Notifications Not Working
Notifications are logged to the console. Check the terminal where the server is running to see notification messages.

## Next Steps

1. **Customize**: Update admin credentials in `server.js`
2. **Integrate**: Add real SMS/Email services (Twilio, SendGrid)
3. **Deploy**: Host on a cloud platform (Heroku, AWS, Azure)
4. **Secure**: Implement proper authentication and HTTPS

## Support

For detailed documentation, see `README.md`

---

**Happy Testing! 🚀**