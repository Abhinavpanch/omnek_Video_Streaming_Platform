require('dotenv').config({ path: '../.env' }); 
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const xlsx = require('xlsx');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const nodemailer = require('nodemailer');
const swaggerUi = require('swagger-ui-express'); 

const app = express();

app.use(cors());
app.use(express.json());

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const swaggerDocument = {
  openapi: '3.0.0',
  info: { 
    title: 'Sales Insight Automator API', 
    version: '1.0.0' 
  },
  paths: {
    '/generate-summary': {
      post: {
        summary: 'Uploads .csv or .xlsx sales data, generates an AI summary, and emails it.',
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  file: { type: 'string', format: 'binary' },
                  email: { type: 'string' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Brief sent successfully!' },
          400: { description: 'Invalid file format or missing data.' },
          500: { description: 'Internal server error.' }
        }
      }
    }
  }
};

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/generate-summary', upload.single('file'), async (req, res) => {
  try {
    const email = req.body.email;
    const file = req.file;

    if (!file || !email) {
      return res.status(400).json({ error: 'File and recipient email are required.' });
    }

    let parsedData = "";
    if (file.originalname.endsWith('.csv') || file.originalname.endsWith('.xlsx')) {
        const workbook = xlsx.read(file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        parsedData = xlsx.utils.sheet_to_csv(sheet); 
    } else {
        return res.status(400).json({ error: 'Invalid file format. Please upload .csv or .xlsx' });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `Analyze this Q1 sales data and generate a professional narrative summary for executive leadership:\n\n${parsedData}`;
    const result = await model.generateContent(prompt);
    const summary = result.response.text();

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASSWORD
      }
    });

    const mailOptions = {
      from: process.env.SMTP_EMAIL,
      to: email,
      subject: 'Automated Sales Data Brief',
      text: summary
    };

    await transporter.sendMail(mailOptions);
    res.status(200).json({ status: 'success', message: 'Brief sent successfully!' });
    
  } catch (error) {
    console.error("Error processing request:", error);
    res.status(500).json({ error: 'An error occurred while processing the request.' });
  }
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
  console.log(`Swagger Docs available at http://localhost:${PORT}/docs`);
});