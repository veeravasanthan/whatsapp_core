// Global variables
let currentUser = null;
let selectedUser = null;
let usersList = [];

// API Base URL
const API_BASE_URL = 'http://localhost:8080';

// Tab switching
function showTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('register-form').style.display = 'none';
    
    if (tabName === 'login') {
        document.querySelector('.tab-btn:nth-child(1)').classList.add('active');
        document.getElementById('login-form').style.display = 'block';
    } else {
        document.querySelector('.tab-btn:nth-child(2)').classList.add('active');
        document.getElementById('register-form').style.display = 'block';
    }
}

// Show error modal
function showError(message) {
    document.getElementById('error-message').textContent = message;
    document.getElementById('error-modal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('error-modal').style.display = 'none';
}

// Register function
async function register() {
    const username = document.getElementById('reg-username').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value.trim();
    
    if (!username || !email || !password) {
        showError('All fields are required');
        return;
    }
    
    if (password.length < 6) {
        showError('Password must be at least 6 characters');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Registration successful! Please login.');
            showTab('login');
            // Clear form
            document.getElementById('reg-username').value = '';
            document.getElementById('reg-email').value = '';
            document.getElementById('reg-password').value = '';
        } else {
            showError(data.error || 'Registration failed');
        }
    } catch (error) {
        showError('Network error. Please check if server is running.');
    }
}

// Login function
async function login() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value.trim();
    
    if (!username || !password) {
        showError('Username and password are required');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data.user;
            showChatSection();
            loadUsers();
            // Clear form
            document.getElementById('login-username').value = '';
            document.getElementById('login-password').value = '';
        } else {
            showError(data.error || 'Login failed');
        }
    } catch (error) {
        showError('Network error. Please check if server is running.');
    }
}

// Show chat section after login
function showChatSection() {
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('chat-section').style.display = 'block';
    
    document.getElementById('current-user').textContent = currentUser.username;
    document.getElementById('current-user-id').textContent = `ID: ${currentUser.id}`;
}

// Logout function
function logout() {
    currentUser = null;
    selectedUser = null;
    usersList = [];
    
    document.getElementById('chat-section').style.display = 'none';
    document.getElementById('auth-section').style.display = 'block';
    
    // Clear chat
    document.getElementById('messages-container').innerHTML = `
        <div class="welcome-message">
            <i class="fas fa-comments"></i>
            <p>Select a user from the list to start chatting</p>
        </div>
    `;
}

// Load users (except current user)
async function loadUsers() {
    try {
        // In a real app, you would have an endpoint to get all users
        // For now, we'll implement a search-based approach
        document.getElementById('users-container').innerHTML = `
            <div class="user-item">
                <div class="user-details">
                    <p>Search for users above</p>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

// Search user by username
async function searchUser() {
    const searchTerm = document.getElementById('search-user').value.trim();
    
    if (!searchTerm) {
        showError('Please enter a username to search');
        return;
    }
    
    if (searchTerm === currentUser.username) {
        showError('You cannot chat with yourself');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/user/${searchTerm}`);
        
        if (response.ok) {
            const user = await response.json();
            displayUserInList(user);
        } else if (response.status === 404) {
            showError('User not found');
        } else {
            showError('Error searching for user');
        }
    } catch (error) {
        showError('Network error');
    }
}

// Display user in the list
function displayUserInList(user) {
    const usersContainer = document.getElementById('users-container');
    
    // Check if user already exists in list
    const existingUser = usersList.find(u => u.id === user.id);
    if (existingUser) {
        // User already in list, just select it
        selectUser(user);
        return;
    }
    
    // Add to users list
    usersList.push(user);
    
    // Create user item
    const userItem = document.createElement('div');
    userItem.className = 'user-item';
    userItem.dataset.userId = user.id;
    userItem.innerHTML = `
        <div class="avatar">
            <i class="fas fa-user"></i>
        </div>
        <div class="user-details">
            <h4>${user.username}</h4>
            <p>${user.email}</p>
        </div>
    `;
    
    userItem.onclick = () => selectUser(user);
    
    // Clear the initial message if it exists
    if (usersContainer.children.length === 1 && 
        usersContainer.children[0].querySelector('p')) {
        usersContainer.innerHTML = '';
    }
    
    usersContainer.prepend(userItem);
    
    // Select this user
    selectUser(user);
}

// Select a user to chat with
function selectUser(user) {
    selectedUser = user;
    
    // Update UI
    document.getElementById('chat-with-user').textContent = `Chat with ${user.username}`;
    
    // Enable message input
    document.getElementById('message-input').disabled = false;
    document.getElementById('send-btn').disabled = false;
    document.getElementById('message-input').focus();
    
    // Update active state in user list
    document.querySelectorAll('.user-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.userId === user.id) {
            item.classList.add('active');
        }
    });
    
    // Load chat history
    loadChatHistory();
}

// Load chat history
async function loadChatHistory() {
    if (!currentUser || !selectedUser) return;
    
    try {
        const response = await fetch(
            `${API_BASE_URL}/chat/messages?user1Id=${currentUser.id}&user2Id=${selectedUser.id}`
        );
        
        if (response.ok) {
            const messages = await response.json();
            displayMessages(messages);
        }
    } catch (error) {
        console.error('Error loading chat history:', error);
    }
}

// Display messages
function displayMessages(messages) {
    const messagesContainer = document.getElementById('messages-container');
    messagesContainer.innerHTML = '';
    
    if (messages.length === 0) {
        messagesContainer.innerHTML = `
            <div class="welcome-message">
                <i class="fas fa-comment-slash"></i>
                <p>No messages yet. Start the conversation!</p>
            </div>
        `;
        return;
    }
    
    // Sort messages by timestamp
    messages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    
    messages.forEach(message => {
        const isSent = message.senderId === currentUser.id;
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isSent ? 'sent' : 'received'}`;
        
        const time = new Date(message.timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        messageDiv.innerHTML = `
            <div class="message-content">
                ${message.content}
                <div class="message-info">
                    <span>${time}</span>
                    <span>${message.status}</span>
                </div>
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
    });
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Send message
async function sendMessage() {
    const input = document.getElementById('message-input');
    const content = input.value.trim();
    
    if (!content || !currentUser || !selectedUser) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/chat/send`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                senderId: currentUser.id,
                receiverId: selectedUser.id,
                content: content
            })
        });
        
        if (response.ok) {
            // Clear input
            input.value = '';
            
            // Reload chat history
            loadChatHistory();
        } else {
            const data = await response.json();
            showError(data.error || 'Failed to send message');
        }
    } catch (error) {
        showError('Network error');
    }
}

// Handle Enter key in message input
document.getElementById('message-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Auto-refresh messages every 5 seconds
setInterval(() => {
    if (selectedUser) {
        loadChatHistory();
    }
}, 5000);

// Initialize
showTab('login');