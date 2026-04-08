const http = require('http');

http.get('http://localhost:5000/api/certificates/6612d7c585c8f1e56b3e34b9?token=invalid', (res) => {
  let data = '';
  res.on('data', (c) => data += c);
  res.on('end', () => console.log('Response:', data));
}).on('error', (e) => console.error('Fetch error:', e));
