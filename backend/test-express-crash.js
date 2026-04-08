const express = require('express');
const app = express();

app.get('/crash', async (req, res) => {
    try {
        res.setHeader('Content-Type', 'application/pdf');
        res.write('some pdf data');
        
        // Simulating an error after headers/data are sent
        throw new Error('Something went wrong during PDF generation');
    } catch (err) {
        console.error('Caught error:', err.message);
        // This will throw ERR_HTTP_HEADERS_SENT
        res.status(500).json({ message: 'Server error' });
    }
});

const server = app.listen(5001, async () => {
    console.log('Test server on 5001');
    const http = require('http');
    http.get('http://localhost:5001/crash', (res) => {
        let data = '';
        res.on('data', c => data += c);
        res.on('end', () => {
            console.log('Response ended');
            setTimeout(() => process.exit(0), 1000);
        });
    });
});
