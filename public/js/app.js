const API_URL = '/api/users';
const userForm = document.getElementById('user-form');
const userList = document.getElementById('user-list');
const userIdInput = document.getElementById('user-id');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const userCount = document.getElementById('user-count');
const searchInput = document.getElementById('search-input');
const toast = document.getElementById('toast');

let allUsers = [];

// Fetch and display users
async function fetchUsers() {
    try {
        const res = await fetch(API_URL);
        const data = await res.json();
        allUsers = data;
        renderUsers(allUsers);
        updateUserCount(allUsers.length);
    } catch (err) {
        showToast('Failed to fetch users', 'error');
    }
}

// Render users to table
function renderUsers(users) {
    if (users.length === 0) {
        userList.innerHTML = `
            <tr class="empty-state">
                <td colspan="3">No users found</td>
            </tr>
        `;
        return;
    }

    userList.innerHTML = users.map(user => `
        <tr class="user-row" data-id="${user._id}">
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td class="actions-col">
                <div class="action-btns">
                    <button class="edit-btn" onclick="editUser('${user._id}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete-btn" onclick="deleteUser('${user._id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Add or Update user
userForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const userData = {
        name: nameInput.value,
        email: emailInput.value
    };

    const userId = userIdInput.value;
    const isEdit = !!userId;

    try {
        const url = isEdit ? `${API_URL}/${userId}` : API_URL;
        const method = isEdit ? 'PUT' : 'POST';

        const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        if (res.ok) {
            showToast(isEdit ? 'User updated successfully' : 'User created successfully', 'success');
            resetForm();
            fetchUsers();
        } else {
            const error = await res.json();
            showToast(error.message || 'Error occurred', 'error');
        }
    } catch (err) {
        showToast('Server error', 'error');
    }
});

// Delete user
async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
        const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (res.ok) {
            showToast('User deleted', 'success');
            fetchUsers();
        }
    } catch (err) {
        showToast('Failed to delete user', 'error');
    }
}

// Edit user (Load into form)
function editUser(id) {
    const user = allUsers.find(u => u._id === id);
    if (!user) return;

    userIdInput.value = user._id;
    nameInput.value = user.name;
    emailInput.value = user.email;

    formTitle.innerText = 'Edit User';
    submitBtn.querySelector('span').innerText = 'Update User';
    cancelBtn.classList.remove('hidden');

    // Smooth scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Reset form
cancelBtn.addEventListener('click', resetForm);

function resetForm() {
    userForm.reset();
    userIdInput.value = '';
    formTitle.innerText = 'Add New User';
    submitBtn.querySelector('span').innerText = 'Create User';
    cancelBtn.classList.add('hidden');
}

// Search utility
searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = allUsers.filter(user =>
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term)
    );
    renderUsers(filtered);
});

// UI Helpers
function updateUserCount(count) {
    userCount.innerText = count;
}

function showToast(message, type) {
    toast.innerText = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Initial load
fetchUsers();
