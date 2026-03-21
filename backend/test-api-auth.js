const axios = require('axios');

async function testRegistration() {
    try {
        console.log('Testing registration API...');
        const response = await axios.post('http://localhost:5000/api/auth/register', {
            name: 'Manual Test User',
            email: 'manualtest@example.com',
            password: 'password123'
        });
        console.log('Registration Response:', response.status, response.data);
        
        console.log('Testing login API...');
        const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
            email: 'manualtest@example.com',
            password: 'password123'
        });
        console.log('Login Response:', loginResponse.status, loginResponse.data);
        
    } catch (error) {
        console.error('API Test Error:', error.response ? error.response.status : error.message);
        if (error.response) {
            console.error('Error Data:', error.response.data);
        }
    }
}

testRegistration();
