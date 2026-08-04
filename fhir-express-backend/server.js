// server.js
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const FHIR_BASE = 'https://hapi.fhir.org/baseR4';

// 1. 建立 Organization
app.post('/api/organization', async (req, res) => {
    const payload = {
        resourceType: "Organization",
        name: req.body.name,
        active: true
    };
    try {
        const response = await axios.post(`${FHIR_BASE}/Organization`, payload);
        res.status(200).json({ id: response.data.id, status: response.status });
    } catch (error) {
        res.status(500).json({ error: error.message, status: error.response?.status });
    }
});

// 2. 建立 Location (關聯至 Organization)
app.post('/api/location', async (req, res) => {
    const payload = {
        resourceType: "Location",
        name: req.body.name,
        status: "active",
        managingOrganization: {
            reference: `Organization/${req.body.orgId}`
        }
    };
    try {
        const response = await axios.post(`${FHIR_BASE}/Location`, payload);
        res.status(200).json({ id: response.data.id, status: response.status });
    } catch (error) {
        res.status(500).json({ error: error.message, status: error.response?.status });
    }
});

// 3. 建立 Patient (關聯至 Organization)
app.post('/api/patient', async (req, res) => {
    const payload = {
        resourceType: "Patient",
        name: [{ family: req.body.familyName, given: [req.body.givenName] }],
        managingOrganization: {
            reference: `Organization/${req.body.orgId}`
        }
    };
    try {
        const response = await axios.post(`${FHIR_BASE}/Patient`, payload);
        res.status(200).json({ id: response.data.id, status: response.status });
    } catch (error) {
        res.status(500).json({ error: error.message, status: error.response?.status });
    }
});

// 4. 查詢某 Organization 的所有病人
app.get('/api/organization/:id/patients', async (req, res) => {
    try {
        // 使用 FHIR 的 Search API
        const response = await axios.get(`${FHIR_BASE}/Patient?organization=${req.params.id}`);
        res.status(200).json(response.data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 5. 查詢指定 ID 的病人
app.get('/api/patient/:id', async (req, res) => {
    try {
        const response = await axios.get(`${FHIR_BASE}/Patient/${req.params.id}`);
        res.status(200).json(response.data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Express Server running on http://localhost:${PORT}`);
});