const { Client } = require('pg');

async function testLocal() {
    const client = new Client({
        host: 'localhost',
        port: 5432,
        user: 'postgres',
        password: '', // Try empty password
    });

    try {
        await client.connect();
        console.log('Successfully connected to local PostgreSQL with empty password!');
        await client.end();
    } catch (err) {
        console.error('Failed to connect with empty password:', err.message);
        
        // Try common defaults
        const passwords = ['postgres', 'password', 'admin', 'root'];
        for (const pwd of passwords) {
            const c = new Client({
                host: 'localhost',
                port: 5432,
                user: 'postgres',
                password: pwd,
            });
            try {
                await c.connect();
                console.log(`Successfully connected to local PostgreSQL with password: ${pwd}`);
                await c.end();
                return;
            } catch (e) {
                console.error(`Failed with password: ${pwd}`);
            }
        }
    }
}

testLocal();
