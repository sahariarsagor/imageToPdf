const express = require('express');
const multer = require('multer');
const fs = require('fs');
const { PDFDocument } = require('pdf-lib');
const path = require('path');

const app = express();
const upload = multer({ dest: 'uploads/' });

// ✅ Serve static files (CSS, JS, etc.)
app.use(express.static(__dirname));

// Serve HTML page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Image to PDF conversion route
app.post('/convert', upload.array('images'), async (req, res) => {
  const pdfDoc = await PDFDocument.create();

  for (let file of req.files) {
    const imageBytes = fs.readFileSync(file.path);
    let img;
    if (file.mimetype === 'image/jpeg') {
      img = await pdfDoc.embedJpg(imageBytes);
    } else {
      img = await pdfDoc.embedPng(imageBytes);
    }

    const page = pdfDoc.addPage([img.width, img.height]);
    page.drawImage(img, {
      x: 0,
      y: 0,
      width: img.width,
      height: img.height,
    });

    fs.unlinkSync(file.path); // Cleanup
  }

  const pdfBytes = await pdfDoc.save();

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=output.pdf');
  res.send(Buffer.from(pdfBytes));
});

// Start the server
app.listen(3000, () => {
  console.log('✅ Server running at http://localhost:3000');
});
