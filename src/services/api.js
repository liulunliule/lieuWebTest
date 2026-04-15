const API_ROOT = 'https://69dfead429c070e6597b0110.mockapi.io/api/v1';

// Skills API
export const fetchSkills = async () => {
  try {
    const response = await fetch(`${API_ROOT}/Skill`);
    if (!response.ok) {
      throw new Error('Failed to fetch skills');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching skills:', error);
    // Return default skills nếu API fail
    return [
      { id: 'singing', name: 'Hát' },
      { id: 'drawing', name: 'Vẽ' },
      { id: 'dancing', name: 'Múa' },
      { id: 'programming', name: 'Lập trình' },
      { id: 'cooking', name: 'Nấu ăn' }
    ];
  }
};

// Users API
export const fetchUsers = async () => {
  try {
    const response = await fetch(`${API_ROOT}/Users`);
    if (!response.ok) {
      throw new Error('Failed to fetch users');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
};

// Get user by ID
export const fetchUserById = async (id) => {
  try {
    const response = await fetch(`${API_ROOT}/Users/${id}`);
    if (!response.ok) {
      throw new Error('Failed to fetch user');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
};

// Create user
export const createUser = async (userData) => {
  try {
    const response = await fetch(`${API_ROOT}/Users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    if (!response.ok) {
      throw new Error('Failed to create user');
    }
    return await response.json();
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

// Update user
export const updateUser = async (id, userData) => {
  try {
    const response = await fetch(`${API_ROOT}/Users/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    if (!response.ok) {
      throw new Error('Failed to update user');
    }
    return await response.json();
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
};

// Delete user
export const deleteUser = async (id) => {
  try {
    const response = await fetch(`${API_ROOT}/Users/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to delete user');
    }
    return await response.json();
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};
