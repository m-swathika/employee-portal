const express = require('express');
const axios = require('axios');
const bodyParser = require('body-parser');
const cors = require('cors');
const nodemailer = require('nodemailer');
 
const app = express();
const PORT = 3000; // You can change if needed
 
app.use(cors({
    origin: ['http://localhost:4200', 'http://localhost:4201', 'http://localhost:3000'],
    credentials: true
}));
app.use(bodyParser.json());
 
// SAP OData Base URL
const SAP_BASE_URL = 'http://AZKTLDS5CP.kcloud.com:8000/sap/opu/odata/SAP/ZEMP_PORTAL_SRV_02';
 
// Basic Auth (if required by your SAP system)
const SAP_USERNAME = 'K901649';
const SAP_PASSWORD = 'Achuu2002_';
 
// API to check employee login
app.post('/emplogin', async (req, res) => {
    try {
        const { Pernr, Password } = req.body;
 
        if (!Pernr || !Password) {
            return res.status(400).json({ error: 'Pernr and Password are required' });
        }
 
        // Construct the OData URL
        const odataUrl = `${SAP_BASE_URL}/ZEMP_LOGINSet(Pernr='${Pernr}',Password='${Password}')?$format=json`;
 
        // Call SAP OData
        const response = await axios.get(odataUrl, {
            auth: {
                username: SAP_USERNAME,
                password: SAP_PASSWORD
            },
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
 
        // Send SAP response to frontend
        return res.json(response.data);
 
    } catch (error) {
        console.error('Error calling SAP OData:', error.message);
        return res.status(500).json({ error: 'Failed to fetch data from SAP' });
    }
});
 

app.post('/empprofile', async (req, res) => {
    try {
        console.log('📋 Profile request received:', req.body);
        const { Pernr } = req.body;
 
        if (!Pernr) {
            console.log('❌ Pernr is missing in request');
            return res.status(400).json({ error: 'Pernr is required' });
        }
 
        // OData URL with $filter
        const odataUrl = `${SAP_BASE_URL}/ZEMP_PROFILESet?$filter=Pernr eq '${Pernr}'&$format=json`;
        console.log('🔗 OData URL:', odataUrl);
 
        // Call SAP OData service
        const response = await axios.get(odataUrl, {
            auth: {
                username: SAP_USERNAME,
                password: SAP_PASSWORD
            },
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
 
        // Extract actual data (usually in response.data.d.results)
        const profileData = response.data?.d?.results || [];
        console.log('✅ Profile data retrieved:', profileData.length, 'records');
 
        return res.json(profileData);
 
    } catch (error) {
        console.error('❌ Error fetching profile from SAP:', error.message);
        return res.status(500).json({ error: 'Failed to fetch profile data from SAP' });
    }
});


app.post('/empleave', async (req, res) => {
    try {
        const { Pernr } = req.body;
 
        if (!Pernr) {
            return res.status(400).json({ error: 'Pernr is required' });
        }
 
        // OData URL with $filter
        const odataUrl = `${SAP_BASE_URL}/ZEMP_LEAVE_REQSet?$filter=Pernr eq '${Pernr}'&$format=json`;
 
        // Call SAP OData service
        const response = await axios.get(odataUrl, {
            auth: {
                username: SAP_USERNAME,
                password: SAP_PASSWORD
            },
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
 
        // Extract actual data (usually in response.data.d.results)
        const profileData = response.data?.d?.results || [];
 
        return res.json(profileData);
 
    } catch (error) {
        console.error('Error fetching profile from SAP:', error.message);
        return res.status(500).json({ error: 'Failed to fetch profile data from SAP' });
    }
});


app.post('/emppayslip', async (req, res) => {
    try {
        const { Pernr } = req.body;
 
        if (!Pernr) {
            return res.status(400).json({ error: 'Pernr is required' });
        }
 
        // OData URL with $filter
        const odataUrl = `${SAP_BASE_URL}/ZEMP_PAYSLIP_DISPSet?$filter=EmpId eq '${Pernr}'&$format=json`;
 
        // Call SAP OData service
        const response = await axios.get(odataUrl, {
            auth: {
                username: SAP_USERNAME,
                password: SAP_PASSWORD
            },
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
 
        // Extract actual data (usually in response.data.d.results)
        const profileData = response.data?.d?.results || [];
 
        return res.json(profileData);
 
    } catch (error) {
        console.error('Error fetching profile from SAP:', error.message);
        return res.status(500).json({ error: 'Failed to fetch profile data from SAP' });
    }
});



app.post('/emppayslip-pdf', async (req, res) => {
    try {
        const { Pernr } = req.body;
        if (!Pernr) {
            return res.status(400).json({ error: 'Pernr is required' });
        }
        // OData URL for PDF
        const odataUrl = `${SAP_BASE_URL}/ZEMP_PAYSLIP_FORMSet('${Pernr}')/$value`;
        const response = await axios.get(odataUrl, {
            auth: {
                username: SAP_USERNAME,
                password: SAP_PASSWORD,
            },
            responseType: 'arraybuffer', // Important for PDF data
            headers: {
                Accept: 'application/pdf',
            }
        });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=payslip_${Pernr}.pdf`);
        res.send(response.data);
    } catch (error) {
        console.error('❌ Payslip PDF Fetch Error:', error.message);
        res.status(500).json({
            message: 'Failed to fetch payslip PDF from SAP',
            details: error.message
        });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Employee Portal Backend is running',
        timestamp: new Date().toISOString(),
        endpoints: {
            login: 'POST /emplogin',
            profile: 'POST /empprofile',
            leave: 'POST /empleave',
            payslip: 'POST /emppayslip',
            payslipPdf: 'POST /emppayslip-pdf'
        }
    });
});

app.post("/send-email", async (req, res) => {
    const { to, subject, body, payslipData, pdfAttachment } = req.body;
    console.log('Email request received:', { to, subject, hasPdfAttachment: !!pdfAttachment, payslipData: payslipData ? 'Present' : 'Not present' });

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: 'achuu2002@gmail.com', // Replace with your Gmail
            pass: 'hoyf wbyq nacy fube'  // Replace with your Gmail app password
        }
    });

    let attachments = [];
    if (pdfAttachment) {
        try {
            const pdfBuffer = Buffer.from(pdfAttachment, 'base64');
            console.log('PDF converted successfully, size:', pdfBuffer.length, 'bytes');
            attachments.push({
                filename: `payslip_${payslipData?.employeeId || 'employee'}_${payslipData?.month || 'month'}_${payslipData?.year || 'year'}.pdf`,
                content: pdfBuffer,
                contentType: 'application/pdf'
            });
        } catch (error) {
            console.error('Error converting PDF:', error);
            return res.status(400).json({ error: 'Invalid PDF data' });
        }
    }

    const mailOptions = {
        from: 'achuu2002@gmail.com', // Use the same email as in transporter
        to,
        subject,
        html: body,
        attachments
    };

    try {
        console.log('Sending email to:', to);
        await transporter.sendMail(mailOptions);
        console.log('Email sent successfully');
        res.json({ success: true, message: 'Email sent successfully with PDF attachment' });
    } catch (error) {
        console.error('Email error:', error);
        res.status(500).json({ error: 'Failed to send email: ' + error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Available endpoints:');
    console.log('- POST /emplogin - Employee login');
    console.log('- POST /empprofile - Get employee profile');
    console.log('- POST /empleave - Get employee leave data');
    console.log('- POST /emppayslip - Get employee payslip data');
    console.log('- POST /emppayslip-pdf - Get employee payslip PDF');
    console.log('- GET /health - Health check');
});