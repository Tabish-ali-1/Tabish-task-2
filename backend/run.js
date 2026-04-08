process.on('uncaughtException', err => {
    require('fs').writeFileSync('crash.txt', err.stack || err.toString());
    process.exit(1);
});
process.on('unhandledRejection', err => {
    require('fs').writeFileSync('crash.txt', err.stack || err.toString());
    process.exit(1);
});
require('./server.js');
