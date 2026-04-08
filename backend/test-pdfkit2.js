const PDFDocument = require('pdfkit');
const fs = require('fs');
try {
  const doc = new PDFDocument();
  doc.pipe(fs.createWriteStream('out.pdf'));
  doc.rect(0,0,10,10).fill('#fff');
  doc.fontSize(40).fill('#000').text('test');
  doc.end();
  console.log('Success');
} catch(e) {
  console.error('Error:', e);
}
