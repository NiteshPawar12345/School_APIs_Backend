const express = require('express');
const { pool, initializeDB } = require('./db');

const app = express();
app.use(express.json());

// Add School API
app.post('/addSchool', async (req, res) => {
    const { name, address, latitude, longitude } = req.body;

    // Validation
    if (!name || typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ error: 'Valid name is required.' });
    }
    if (!address || typeof address !== 'string' || address.trim() === '') {
        return res.status(400).json({ error: 'Valid address is required.' });
    }
    if (latitude === undefined || typeof latitude !== 'number') {
        return res.status(400).json({ error: 'Valid latitude as a number is required.' });
    }
    if (longitude === undefined || typeof longitude !== 'number') {
        return res.status(400).json({ error: 'Valid longitude as a number is required.' });
    }

    try {
        const [result] = await pool.query(
            'INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)',
            [name.trim(), address.trim(), latitude, longitude]
        );
        res.status(201).json({ message: 'School added successfully', id: result.insertId });
    } catch (error) {
        console.error('Error adding school:', error);
        res.status(500).json({ error: 'Database error while adding school.' });
    }
});


// Haversine formula to calculate the distance between two coordinates
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth Radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// List Schools API
app.get('/listSchools', async (req, res) => {
    // Parse query params to floats
    const userLat = parseFloat(req.query.latitude);
    const userLon = parseFloat(req.query.longitude);

    if (isNaN(userLat) || isNaN(userLon)) {
        return res.status(400).json({ error: 'Valid latitude and longitude are required in query parameters.' });
    }

    try {
        const [rows] = await pool.query('SELECT * FROM schools');

        // Calculate distance and sort based on proximity
        const sortedSchools = rows.map(school => {
            return {
                ...school,
                distance: calculateDistance(userLat, userLon, school.latitude, school.longitude)
            };
        }).sort((a, b) => a.distance - b.distance);

        res.status(200).json(sortedSchools);
    } catch (error) {
        console.error('Error listing schools:', error);
        res.status(500).json({ error: 'Database error while listing schools.' });
    }
});

const PORT = process.env.PORT || 3000;

initializeDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
});
