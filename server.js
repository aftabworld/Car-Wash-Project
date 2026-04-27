const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const XLSX = require('xlsx');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

// In-memory database
let riders = [];
let sessions = new Map(); // Store active sessions

// Default admin credentials
const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin',
  role: 'admin'
};

// Helper function to generate simple token
function generateToken() {
  return 'token_' + Math.random().toString(36).substr(2, 9) + Date.now();
}

// Helper function to send notification (placeholder)
function sendNotification(recipient, message, type = 'email') {
  console.log(`[${type.toUpperCase()} NOTIFICATION]`);
  console.log(`To: ${recipient}`);
  console.log(`Message: ${message}`);
  console.log('---');
  // In production, integrate with SMS/Email service (Twilio, SendGrid, etc.)
}

// Helper function to calculate statistics
function calculateStats() {
  const totalRiders = riders.length;
  const occupiedRiders = riders.filter(r => r.status === 'booked').length;
  const availableRiders = riders.filter(r => r.status === 'available').length;
  const availableIn15Min = riders.filter(r => r.status === 'available_15min').length;
  
  return {
    totalRiders,
    occupiedRiders,
    availableRiders,
    availableIn15Min
  };
}

// Authentication middleware
function authenticate(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  
  req.user = sessions.get(token);
  next();
}

// Routes

// Login endpoint
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password required' });
  }
  
  // Check admin credentials
  if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    const token = generateToken();
    sessions.set(token, { username, role: 'admin' });
    
    return res.json({
      success: true,
      token,
      user: { username, role: 'admin' },
      message: 'Login successful'
    });
  }
  
  // Check if rider exists
  const rider = riders.find(r => r.riderId === username || r.riderName === username);
  if (rider && password === 'rider123') { // Default rider password
    const token = generateToken();
    sessions.set(token, { username: rider.riderName, role: 'rider', riderId: rider.riderId });
    
    return res.json({
      success: true,
      token,
      user: { username: rider.riderName, role: 'rider', riderId: rider.riderId },
      message: 'Login successful'
    });
  }
  
  return res.status(401).json({ success: false, message: 'Invalid credentials' });
});

// Logout endpoint
app.post('/api/logout', authenticate, (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  sessions.delete(token);
  res.json({ success: true, message: 'Logged out successfully' });
});

// Get all riders
app.get('/api/riders', authenticate, (req, res) => {
  res.json({ success: true, riders, stats: calculateStats() });
});

// Get single rider (for rider role)
app.get('/api/riders/:id', authenticate, (req, res) => {
  const rider = riders.find(r => r.riderId === req.params.id);
  
  if (!rider) {
    return res.status(404).json({ success: false, message: 'Rider not found' });
  }
  
  res.json({ success: true, rider });
});

// Add new rider
app.post('/api/riders', authenticate, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  
  const { riderId, riderName, address, phoneNumber, joiningDate, monthlyAttendance, remark } = req.body;
  
  // Validation
  if (!riderId || !riderName || !phoneNumber) {
    return res.status(400).json({ success: false, message: 'Required fields missing' });
  }
  
  // Check if rider already exists
  if (riders.find(r => r.riderId === riderId)) {
    return res.status(400).json({ success: false, message: 'Rider ID already exists' });
  }
  
  const newRider = {
    riderId,
    riderName,
    address: address || '',
    phoneNumber,
    joiningDate: joiningDate || new Date().toISOString().split('T')[0],
    monthlyAttendance: monthlyAttendance || 0,
    remark: remark || '',
    status: 'available', // available, booked, available_15min
    createdAt: new Date().toISOString()
  };
  
  riders.push(newRider);
  
  res.json({ success: true, message: 'Rider added successfully', rider: newRider, stats: calculateStats() });
});

// Update rider
app.put('/api/riders/:id', authenticate, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  
  const riderIndex = riders.findIndex(r => r.riderId === req.params.id);
  
  if (riderIndex === -1) {
    return res.status(404).json({ success: false, message: 'Rider not found' });
  }
  
  const { riderName, address, phoneNumber, joiningDate, monthlyAttendance, remark } = req.body;
  
  riders[riderIndex] = {
    ...riders[riderIndex],
    riderName: riderName || riders[riderIndex].riderName,
    address: address !== undefined ? address : riders[riderIndex].address,
    phoneNumber: phoneNumber || riders[riderIndex].phoneNumber,
    joiningDate: joiningDate || riders[riderIndex].joiningDate,
    monthlyAttendance: monthlyAttendance !== undefined ? monthlyAttendance : riders[riderIndex].monthlyAttendance,
    remark: remark !== undefined ? remark : riders[riderIndex].remark,
    updatedAt: new Date().toISOString()
  };
  
  res.json({ success: true, message: 'Rider updated successfully', rider: riders[riderIndex], stats: calculateStats() });
});

// Delete rider
app.delete('/api/riders/:id', authenticate, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  
  const riderIndex = riders.findIndex(r => r.riderId === req.params.id);
  
  if (riderIndex === -1) {
    return res.status(404).json({ success: false, message: 'Rider not found' });
  }
  
  const deletedRider = riders.splice(riderIndex, 1)[0];
  
  res.json({ success: true, message: 'Rider deleted successfully', rider: deletedRider, stats: calculateStats() });
});

// Update rider status (Book/Available by admin)
app.patch('/api/riders/:id/status', authenticate, (req, res) => {
  const { status } = req.body;
  const riderIndex = riders.findIndex(r => r.riderId === req.params.id);
  
  if (riderIndex === -1) {
    return res.status(404).json({ success: false, message: 'Rider not found' });
  }
  
  const rider = riders[riderIndex];
  
  // Admin booking/making available
  if (req.user.role === 'admin') {
    if (status === 'booked') {
      riders[riderIndex].status = 'booked';
      // Send notification to rider
      sendNotification(
        rider.phoneNumber,
        `You have been booked by admin. Please check your dashboard.`,
        'sms'
      );
    } else if (status === 'available') {
      riders[riderIndex].status = 'available';
    }
  }
  
  // Rider marking themselves as available in 15 min
  if (req.user.role === 'rider' && status === 'available_15min') {
    riders[riderIndex].status = 'available_15min';
    // Send notification to admin
    sendNotification(
      'admin@example.com',
      `Rider ${rider.riderName} (${rider.riderId}) will be available within 15 minutes.`,
      'email'
    );
  }
  
  res.json({ success: true, message: 'Status updated successfully', rider: riders[riderIndex], stats: calculateStats() });
});

// Import riders from XLS file
app.post('/api/import', authenticate, upload.single('file'), (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  
  try {
    const workbook = XLSX.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);
    
    let importedCount = 0;
    let skippedCount = 0;
    
    data.forEach(row => {
      const riderId = row['RiderId#'] || row['riderId'] || row['RiderID'];
      const riderName = row['Rider Name'] || row['riderName'] || row['name'];
      const address = row['Address'] || row['address'] || '';
      const phoneNumber = row['Phone Number'] || row['phoneNumber'] || row['phone'];
      const joiningDate = row['Joining Date'] || row['joiningDate'] || new Date().toISOString().split('T')[0];
      const monthlyAttendance = row['Monthy attendance'] || row['monthlyAttendance'] || row['Monthly Attendance'] || 0;
      const remark = row['Remark'] || row['remark'] || '';
      
      if (riderId && riderName && phoneNumber) {
        // Check if rider already exists
        if (!riders.find(r => r.riderId === String(riderId))) {
          riders.push({
            riderId: String(riderId),
            riderName,
            address,
            phoneNumber: String(phoneNumber),
            joiningDate,
            monthlyAttendance: Number(monthlyAttendance) || 0,
            remark,
            status: 'available',
            createdAt: new Date().toISOString()
          });
          importedCount++;
        } else {
          skippedCount++;
        }
      }
    });
    
    // Clean up uploaded file
    fs.unlinkSync(req.file.path);
    
    res.json({
      success: true,
      message: `Import completed. ${importedCount} riders imported, ${skippedCount} skipped (duplicates).`,
      imported: importedCount,
      skipped: skippedCount,
      stats: calculateStats()
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ success: false, message: 'Error importing file: ' + error.message });
  }
});

// Export riders to XLS file
app.get('/api/export', authenticate, (req, res) => {
  try {
    const exportData = riders.map(rider => ({
      'RiderId#': rider.riderId,
      'Rider Name': rider.riderName,
      'Address': rider.address,
      'Phone Number': rider.phoneNumber,
      'Joining Date': rider.joiningDate,
      'Monthly Attendance': rider.monthlyAttendance,
      'Remark': rider.remark,
      'Status': rider.status
    }));
    
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Riders');
    
    const fileName = `riders_export_${Date.now()}.xlsx`;
    const filePath = path.join(__dirname, 'uploads', fileName);
    
    // Ensure uploads directory exists
    if (!fs.existsSync('uploads')) {
      fs.mkdirSync('uploads');
    }
    
    XLSX.writeFile(workbook, filePath);
    
    res.download(filePath, fileName, (err) => {
      if (err) {
        console.error('Error downloading file:', err);
      }
      // Clean up file after download
      fs.unlinkSync(filePath);
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error exporting file: ' + error.message });
  }
});

// Get statistics
app.get('/api/stats', authenticate, (req, res) => {
  res.json({ success: true, stats: calculateStats() });
});

// Serve index.html for root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Create uploads directory if it doesn't exist
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log('Default admin credentials: username=admin, password=admin');
});

// Made with Bob
