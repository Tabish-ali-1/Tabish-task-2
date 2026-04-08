try {
  require('pdfkit');
  console.log('PDFKIT loaded');
} catch(e) {
  console.log('PDFKIT error', e);
}
