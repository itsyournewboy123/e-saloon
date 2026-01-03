
const mongoose = require('mongoose');
require('dotenv').config();

console.log('Mongoose version:', mongoose.version);
console.log('Testing connection...');

const uri = process.env.MONGODB_URI;

// Simple connection - no options
mongoose.connect(uri)
    .then(() => {
        console.log('✅ Connected successfully!');
        console.log('Database:', mongoose.connection.name);
        process.exit(0);
    })
    .catch(err => {
        console.error('❌ Connection failed:', err.message);
        console.log('\nTrying with native MongoDB driver...');
        
        // Try native MongoDB driver
        const { MongoClient } = require('mongodb');
        const client = new MongoClient(uri);
        
        client.connect()
            .then(() => {
                console.log('✅ Connected with native driver!');
                client.close();
                process.exit(0);
            })
            .catch(nativeErr => {
                console.error('❌ Native driver also failed:', nativeErr.message);
                process.exit(1);
            });
    });


