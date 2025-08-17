const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const axios = require('axios');
const xml2js = require('xml2js');
const https = require('https');

const app = express();
const PORT = 4000;

app.use(cors());
app.use(bodyParser.json());

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
});

app.post("/login", async (req, res) => {
    const { MAIN_ENGINEER, PASSWORD } = req.body;

    // Validate input
    if (!MAIN_ENGINEER || !PASSWORD) {
        return res.status(400).json({
            success: false,
            message: "MAIN_ENGINEER and PASSWORD are required"
        });
    }

    try {
        // Step 1: Construct the OData GET URL
        const url = `http://AZKTLDS5CP.kcloud.com:8000/sap/opu/odata/sap/ZMAINT_SWA_SRV/ZMAINT_LOGIN_SWASet(MAIN_ENGINEER='${MAIN_ENGINEER}',PASSWORD='${PASSWORD}')?$format=json`;

        // Step 2: Send request to SAP OData service
        const response = await axios({
            method: 'GET',
            url: url,
            headers: {
                'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',  // Replace with your actual base64-encoded credentials
                'Accept': 'application/json'
            },
            httpsAgent: new https.Agent({ rejectUnauthorized: false })
        });

        const data = response.data.d;

        res.json({
            success: true,
            status: data.STATUS,
            main_engineer: data.MAIN_ENGINEER,
            password: data.PASSWORD,  // Warning: sending back password not recommended
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Login request error:", error.message);
        if (error.response) {
            console.error("Status:", error.response.status);
            console.error("Data:", error.response.data);
        }

        res.status(500).json({
            success: false,
            message: "Login failed",
            error: error.response?.data || error.message
        });
    }
});

// OData Maintenance Notifications
app.post("/notifications", async (req, res) => {
    const { iwerk } = req.query;

    // Default plant if not provided
    const plant = iwerk || '0001';

    try {
        // Step 1: Get CSRF token
        const tokenResponse = await axios({
            method: 'GET',
            url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/opu/odata/sap/ZMAINT_SWA_SRV/ZMAINT_NOTI_SWASet',
            headers: {
                'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
                'X-CSRF-Token': 'Fetch'
            },
            httpsAgent: new https.Agent({
                rejectUnauthorized: false
            })
        });

        const csrfToken = tokenResponse.headers['x-csrf-token'];
        const cookies = tokenResponse.headers['set-cookie'];

        // Step 2: Get maintenance notifications
        const options = {
            method: 'GET',
            url: `http://AZKTLDS5CP.kcloud.com:8000/sap/opu/odata/sap/ZMAINT_SWA_SRV/ZMAINT_NOTI_SWASet?$filter=Iwerk eq '${plant}'`,
            headers: {
                'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
                'Accept': 'application/xml',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-Token': csrfToken,
                'Cookie': cookies ? cookies.join('; ') : ''
            },
            httpsAgent: new https.Agent({
                rejectUnauthorized: false
            })
        };

        const response = await axios(options);
        
        // Parse XML response
        const parser = new xml2js.Parser({
            explicitArray: false,
            ignoreAttrs: false,
            tagNameProcessors: [xml2js.processors.stripPrefix]
        });

        const result = await parser.parseStringPromise(response.data);
        
        // Extract entries from the feed
        let entries = [];
        if (result.feed && result.feed.entry) {
            // Handle both single entry and multiple entries
            const feedEntries = Array.isArray(result.feed.entry) ? result.feed.entry : [result.feed.entry];
            
            entries = feedEntries.map(entry => {
                const properties = entry.content.properties;
                return {
                    qmnum: properties.Qmnum,           // Notification Number
                    iwerk: properties.Iwerk,           // Plant
                    iloan: properties.Iloan,           // Functional Location
                    equnr: properties.Equnr,           // Equipment Number
                    ingrp: properties.Ingrp,           // Planner Group
                    ausvn: properties.Ausvn,           // Breakdown Date
                    qmart: properties.Qmart,           // Notification Type
                    auztv: properties.Auztv,           // Breakdown Duration
                    artpr: properties.Artpr,           // Priority Type
                    qmtxt: properties.Qmtxt,           // Description
                    priok: properties.Priok || '',     // Priority
                    arbplwerk: properties.Arbplwerk,    // Work Center Plant
                    swerk: properties.swerk,
                    qmdab: properties.Qmdab        // Created By
                };
            });
        }

        res.json({
            success: true,
            plant: plant,
            count: entries.length,
            notifications: entries,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Request error:", error.message);
        if (error.response) {
            console.error("Response status:", error.response.status);
            console.error("Response data:", error.response.data);
        }
        return res.status(500).send({ 
            success: false,
            error: "Request failed",
            message: error.response?.data || error.message
        });
    }
})

// OData Maintenance WorkOrder
app.post("/workorder", async (req, res) => {
    const { werks } = req.query;

    // Default plant if not provided
    const plant = werks || '0001';

    try {
        // Step 1: Get CSRF token
        const tokenResponse = await axios({
            method: 'GET',
            url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/opu/odata/sap/ZMAINT_SWA_SRV/ZMAINT_WORKORDER_SWASet',
            headers: {
                'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
                'X-CSRF-Token': 'Fetch'
            },
            httpsAgent: new https.Agent({ rejectUnauthorized: false })
        });

        const csrfToken = tokenResponse.headers['x-csrf-token'];
        const cookies = tokenResponse.headers['set-cookie'];

        // Step 2: Get Maintenance Workorders for the plant
        const response = await axios({
            method: 'GET',
            url: `http://AZKTLDS5CP.kcloud.com:8000/sap/opu/odata/sap/ZMAINT_SWA_SRV/ZMAINT_WORKORDER_SWASet?$filter=Werks eq '${plant}'`,
            headers: {
                'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
                'Accept': 'application/xml',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-Token': csrfToken,
                'Cookie': cookies ? cookies.join('; ') : ''
            },
            httpsAgent: new https.Agent({ rejectUnauthorized: false })
        });

        // Step 3: Parse XML response
        const parser = new xml2js.Parser({
            explicitArray: false,
            ignoreAttrs: false,
            tagNameProcessors: [xml2js.processors.stripPrefix]
        });

        const result = await parser.parseStringPromise(response.data);

        let entries = [];
        if (result.feed && result.feed.entry) {
            const feedEntries = Array.isArray(result.feed.entry) ? result.feed.entry : [result.feed.entry];

            entries = feedEntries.map(entry => {
                const properties = entry.content.properties;
                return {
                    aufnr: properties.Aufnr,        // Work Order Number
                    auart: properties.Auart,        // Order Type
                    ktext: properties.Ktext,        // Description
                    autyp: properties.Autyp,        // Order Category
                    bukrs: properties.Bukrs,        // Company Code
                    sowrk: properties.Sowrk,        // Plant Section
                    werks: properties.Werks,        // Plant
                    kappl: properties.Kappl,        // Application
                    kalsm: properties.Kalsm,        // Calculation Schema
                    vaplz: properties.Vaplz,        // Planning Plant
                    kostl: properties.Kostl,        // Cost Center
                    erdat: properties.Erdat,        // Created On
                    objnr: properties.Objnr,        // Object Number
                    kokrs: properties.Kokrs         // Controlling Area
                };
            });
        }

        res.json({
            success: true,
            plant: plant,
            count: entries.length,
            notifications: entries,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Request error:", error.message);
        if (error.response) {
            console.error("Response status:", error.response.status);
            console.error("Response data:", error.response.data);
        }
        return res.status(500).send({
            success: false,
            error: "Request failed",
            message: error.response?.data || error.message
        });
    }
});

// OData Maintenance Plant Details
app.post("/plantdetails", async (req, res) => {
    const { werks } = req.query;

    // Default plant if not provided
    const plant = werks || '0001';

    try {
        // Step 1: Get CSRF token
        const tokenResponse = await axios({
            method: 'GET',
            url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/opu/odata/sap/ZMAINT_SWA_SRV/ZMAINT_PLANT_SWASet',
            headers: {
                'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
                'X-CSRF-Token': 'Fetch'
            },
            httpsAgent: new https.Agent({ rejectUnauthorized: false })
        });

        const csrfToken = tokenResponse.headers['x-csrf-token'];
        const cookies = tokenResponse.headers['set-cookie'];

        // Step 2: Get Plant Details for the plant
        const response = await axios({
            method: 'GET',
            url: `http://AZKTLDS5CP.kcloud.com:8000/sap/opu/odata/sap/ZMAINT_SWA_SRV/ZMAINT_PLANT_SWASet?$filter=Werks eq '${plant}'`,
            headers: {
                'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
                'Accept': 'application/xml',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-Token': csrfToken,
                'Cookie': cookies ? cookies.join('; ') : ''
            },
            httpsAgent: new https.Agent({ rejectUnauthorized: false })
        });

        // Step 3: Parse XML response
        const parser = new xml2js.Parser({
            explicitArray: false,
            ignoreAttrs: false,
            tagNameProcessors: [xml2js.processors.stripPrefix]
        });

        const result = await parser.parseStringPromise(response.data);

        let entries = [];
        if (result.feed && result.feed.entry) {
            const feedEntries = Array.isArray(result.feed.entry) ? result.feed.entry : [result.feed.entry];

            entries = feedEntries.map(entry => {
                const properties = entry.content.properties;
                return {
                    main_engineer: properties.Main_Engineer,   // ZCUST_USERNAME
                    werks: properties.Werks,                  // Plant
                    name1: properties.Name1,                  // Plant Name
                    ort01: properties.Ort01,                  // City
                    stras: properties.Stras                   // Street and House Number
                };
            });
        }

        res.json({
            success: true,
            plant: plant,
            count: entries.length,
            plants: entries,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Plant request error:", error.message);
        if (error.response) {
            console.error("Response status:", error.response.status);
            console.error("Response data:", error.response.data);
        }
        return res.status(500).send({
            success: false,
            error: "Request failed",
            message: error.response?.data || error.message
        });
    }
});

app.post("/plantlist", async (req, res) => {
    const { engineer } = req.query;

    // Default engineer ID if not provided
    const mainEngineer = engineer || '00000001';

    try {
        // Step 1: Get CSRF Token
        const tokenResponse = await axios({
            method: 'GET',
            url: `http://AZKTLDS5CP.kcloud.com:8000/sap/opu/odata/sap/ZMAINT_SWA_SRV/ZMAINT_PLANT1_SWASet?$format=json`,
            headers: {
                'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
                'X-CSRF-Token': 'Fetch'
            },
            httpsAgent: new https.Agent({ rejectUnauthorized: false })
        });

        const csrfToken = tokenResponse.headers['x-csrf-token'];
        const cookies = tokenResponse.headers['set-cookie'];

        // Step 2: Make actual data call with MainEngineer filter
        const response = await axios({
            method: 'GET',
            url: `http://AZKTLDS5CP.kcloud.com:8000/sap/opu/odata/sap/ZMAINT_SWA_SRV/ZMAINT_PLANT1_SWASet?$filter=MainEngineer eq '${mainEngineer}'&$format=json`,
            headers: {
                'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
                'Accept': 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-Token': csrfToken,
                'Cookie': cookies ? cookies.join('; ') : ''
            },
            httpsAgent: new https.Agent({ rejectUnauthorized: false })
        });

        // Step 3: Extract and structure data
        const entries = response.data?.d?.results || [];

        const plantList = entries.map(item => ({
            main_engineer: item.MainEngineer,
            werks: item.Werks
        }));

        // Step 4: Return to frontend
        res.json({
            success: true,
            engineer: mainEngineer,
            count: plantList.length,
            plants: plantList,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Plant List error:", error.message);
        if (error.response) {
            console.error("Status:", error.response.status);
            console.error("Data:", error.response.data);
        }
        res.status(500).json({
            success: false,
            error: "Failed to retrieve plant list",
            message: error.response?.data || error.message
        });
    }
});



// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

module.exports = app;