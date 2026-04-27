// Global variables
let currentUser = null;
let riders = [];
let selectedRiderForAction = null;

// API base URL
const API_BASE = 'http://localhost:3000/api';

// Check authentication on page load
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (!token || !user) {
        window.location.href = 'login.html';
        return;
    }
    
    currentUser = JSON.parse(user);
    document.getElementById('userDisplay').textContent = `Welcome, ${currentUser.username} (${currentUser.role})`;
    
    // Show admin controls only for admin
    if (currentUser.role === 'admin') {
        document.getElementById('adminControls').style.display = 'flex';
    }
    
    // Load riders data
    loadRiders();
    
    // Setup event listeners
    setupEventListeners();
});

// Setup all event listeners
function setupEventListeners() {
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', logout);
    
    // Admin controls
    if (currentUser.role === 'admin') {
        document.getElementById('importDataBtn').addEventListener('click', () => openModal('importModal'));
        document.getElementById('addRiderBtn').addEventListener('click', () => openModal('addRiderModal'));
        document.getElementById('modifyRiderBtn').addEventListener('click', () => openSelectRiderModal('modify'));
        document.getElementById('deleteRiderBtn').addEventListener('click', () => openSelectRiderModal('delete'));
        document.getElementById('exportDataBtn').addEventListener('click', exportData);
        
        // Form submissions
        document.getElementById('importForm').addEventListener('submit', handleImport);
        document.getElementById('addRiderForm').addEventListener('submit', handleAddRider);
        document.getElementById('modifyRiderForm').addEventListener('submit', handleModifyRider);
    }
    
    // Modal close buttons
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

// Load riders from API
async function loadRiders() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/riders`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            riders = data.riders;
            updateStatistics(data.stats);
            renderRiders();
        } else {
            showError('Failed to load riders');
        }
    } catch (error) {
        console.error('Error loading riders:', error);
        showError('Error loading riders');
    }
}

// Update statistics display
function updateStatistics(stats) {
    document.getElementById('occupiedCount').textContent = stats.occupiedRiders;
    document.getElementById('availableCount').textContent = stats.availableRiders;
    document.getElementById('available15Count').textContent = stats.availableIn15Min;
}

// Render riders list
function renderRiders() {
    const ridersList = document.getElementById('ridersList');
    
    if (riders.length === 0) {
        ridersList.innerHTML = '<p class="no-data">No riders found. Import data or add riders to get started.</p>';
        return;
    }
    
    ridersList.innerHTML = riders.map(rider => {
        const statusColor = getStatusColor(rider.status);
        const isAdmin = currentUser.role === 'admin';
        const isRider = currentUser.role === 'rider';
        const isCurrentRider = isRider && currentUser.riderId === rider.riderId;
        
        return `
            <div class="rider-card">
                <div class="rider-header">
                    <div class="rider-info">
                        <h3>${rider.riderName}</h3>
                        <p class="rider-id">ID: ${rider.riderId}</p>
                    </div>
                    <div class="status-indicator">
                        <span class="status-circle" style="background-color: ${statusColor};"></span>
                        <span class="status-text">${getStatusText(rider.status)}</span>
                    </div>
                </div>
                <div class="rider-details">
                    <p><strong>Phone:</strong> ${rider.phoneNumber}</p>
                    <p><strong>Address:</strong> ${rider.address || 'N/A'}</p>
                    <p><strong>Joining Date:</strong> ${rider.joiningDate}</p>
                    <p><strong>Monthly Attendance:</strong> ${rider.monthlyAttendance}</p>
                    ${rider.remark ? `<p><strong>Remark:</strong> ${rider.remark}</p>` : ''}
                </div>
                <div class="rider-actions">
                    ${isAdmin ? `
                        <button class="btn btn-sm btn-success" onclick="updateRiderStatus('${rider.riderId}', 'booked')">Book</button>
                        <button class="btn btn-sm btn-primary" onclick="updateRiderStatus('${rider.riderId}', 'available')">Available</button>
                    ` : ''}
                    ${isCurrentRider && rider.status === 'booked' ? `
                        <button class="btn btn-sm btn-warning" onclick="updateRiderStatus('${rider.riderId}', 'available_15min')">Available within 15 min</button>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
}

// Get status color
function getStatusColor(status) {
    switch(status) {
        case 'available':
            return '#28a745'; // Green
        case 'booked':
            return '#dc3545'; // Red
        case 'available_15min':
            return '#ff9800'; // Orange
        default:
            return '#6c757d'; // Gray
    }
}

// Get status text
function getStatusText(status) {
    switch(status) {
        case 'available':
            return 'Available';
        case 'booked':
            return 'Booked';
        case 'available_15min':
            return 'Available in 15 min';
        default:
            return 'Unknown';
    }
}

// Update rider status
async function updateRiderStatus(riderId, status) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/riders/${riderId}/status`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccess('Status updated successfully');
            loadRiders(); // Reload to update UI
        } else {
            showError(data.message || 'Failed to update status');
        }
    } catch (error) {
        console.error('Error updating status:', error);
        showError('Error updating status');
    }
}

// Handle import
async function handleImport(e) {
    e.preventDefault();
    
    const fileInput = document.getElementById('fileInput');
    const file = fileInput.files[0];
    
    if (!file) {
        showError('Please select a file');
        return;
    }
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/import`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccess(data.message);
            closeModal('importModal');
            fileInput.value = '';
            loadRiders();
        } else {
            showError(data.message || 'Import failed');
        }
    } catch (error) {
        console.error('Error importing:', error);
        showError('Error importing file');
    }
}

// Handle add rider
async function handleAddRider(e) {
    e.preventDefault();
    
    const riderData = {
        riderId: document.getElementById('riderId').value.trim(),
        riderName: document.getElementById('riderName').value.trim(),
        address: document.getElementById('address').value.trim(),
        phoneNumber: document.getElementById('phoneNumber').value.trim(),
        joiningDate: document.getElementById('joiningDate').value,
        monthlyAttendance: parseInt(document.getElementById('monthlyAttendance').value) || 0,
        remark: document.getElementById('remark').value.trim()
    };
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/riders`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(riderData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccess('Rider added successfully');
            closeModal('addRiderModal');
            document.getElementById('addRiderForm').reset();
            loadRiders();
        } else {
            showError(data.message || 'Failed to add rider');
        }
    } catch (error) {
        console.error('Error adding rider:', error);
        showError('Error adding rider');
    }
}

// Open select rider modal
function openSelectRiderModal(action) {
    const modal = document.getElementById('selectRiderModal');
    const title = document.getElementById('selectRiderTitle');
    const list = document.getElementById('selectRiderList');
    
    title.textContent = action === 'modify' ? 'Select Rider to Modify' : 'Select Rider to Delete';
    
    list.innerHTML = riders.map(rider => `
        <div class="select-rider-item" onclick="handleRiderSelection('${rider.riderId}', '${action}')">
            <strong>${rider.riderName}</strong> (ID: ${rider.riderId})
        </div>
    `).join('');
    
    modal.style.display = 'block';
}

// Handle rider selection
function handleRiderSelection(riderId, action) {
    closeModal('selectRiderModal');
    
    if (action === 'modify') {
        openModifyModal(riderId);
    } else if (action === 'delete') {
        deleteRider(riderId);
    }
}

// Open modify modal with rider data
function openModifyModal(riderId) {
    const rider = riders.find(r => r.riderId === riderId);
    
    if (!rider) {
        showError('Rider not found');
        return;
    }
    
    document.getElementById('modifyRiderId').value = rider.riderId;
    document.getElementById('modifyRiderName').value = rider.riderName;
    document.getElementById('modifyAddress').value = rider.address;
    document.getElementById('modifyPhoneNumber').value = rider.phoneNumber;
    document.getElementById('modifyJoiningDate').value = rider.joiningDate;
    document.getElementById('modifyMonthlyAttendance').value = rider.monthlyAttendance;
    document.getElementById('modifyRemark').value = rider.remark;
    
    openModal('modifyRiderModal');
}

// Handle modify rider
async function handleModifyRider(e) {
    e.preventDefault();
    
    const riderId = document.getElementById('modifyRiderId').value;
    const riderData = {
        riderName: document.getElementById('modifyRiderName').value.trim(),
        address: document.getElementById('modifyAddress').value.trim(),
        phoneNumber: document.getElementById('modifyPhoneNumber').value.trim(),
        joiningDate: document.getElementById('modifyJoiningDate').value,
        monthlyAttendance: parseInt(document.getElementById('modifyMonthlyAttendance').value) || 0,
        remark: document.getElementById('modifyRemark').value.trim()
    };
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/riders/${riderId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(riderData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccess('Rider updated successfully');
            closeModal('modifyRiderModal');
            loadRiders();
        } else {
            showError(data.message || 'Failed to update rider');
        }
    } catch (error) {
        console.error('Error updating rider:', error);
        showError('Error updating rider');
    }
}

// Delete rider
async function deleteRider(riderId) {
    if (!confirm('Are you sure you want to delete this rider?')) {
        return;
    }
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/riders/${riderId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccess('Rider deleted successfully');
            loadRiders();
        } else {
            showError(data.message || 'Failed to delete rider');
        }
    } catch (error) {
        console.error('Error deleting rider:', error);
        showError('Error deleting rider');
    }
}

// Export data
async function exportData() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/export`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `riders_export_${Date.now()}.xlsx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            showSuccess('Data exported successfully');
        } else {
            showError('Failed to export data');
        }
    } catch (error) {
        console.error('Error exporting:', error);
        showError('Error exporting data');
    }
}

// Logout
async function logout() {
    try {
        const token = localStorage.getItem('token');
        await fetch(`${API_BASE}/logout`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
    } catch (error) {
        console.error('Logout error:', error);
    }
    
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

// Modal helpers
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Notification helpers
function showSuccess(message) {
    alert('✓ ' + message);
}

function showError(message) {
    alert('✗ ' + message);
}

// Made with Bob
