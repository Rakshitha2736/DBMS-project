const express = require('express');
const oracledb = require('oracledb');
const path = require('path');
const app = express();
const port = 3000;

// Initialize Oracle DB client
oracledb.initOracleClient({
    libDir: 'C:\\Users\\Rakshitha Murugan\\Downloads\\instantclient-basic-windows.x64-19.26.0.0.0dbru\\instantclient_19_26'
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Serve index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Oracle XE DB Config
const dbConfig = {
    user: 'system',
    password: 'kongu',
    connectString: 'localhost:1521/xe'
};

// Insert volunteer application
app.post('/apply', async (req, res) => {
    const { name, club_id, role, event_name } = req.body;
    let connection;
    try {
        connection = await oracledb.getConnection(dbConfig);
        await connection.execute(
            `INSERT INTO volunteer_applications_123 (name, club_id, role, event_name)
             VALUES (:name, :club_id, :role, :event_name)`,
            { name, club_id, role, event_name },
            { autoCommit: true }
        );
        res.json({ success: true, message: 'Application submitted successfully!' });
    } catch (err) {
        console.error('Error inserting data:', err);
        res.status(500).json({ success: false, message: 'Database insertion failed' });
    } finally {
        if (connection) await connection.close();
    }
});

// Update volunteer application by ID
app.put('/update/:id', async (req, res) => {
    const { id } = req.params;
    const { name, club_id, role, event_name } = req.body;
    let connection;
    try {
        connection = await oracledb.getConnection(dbConfig);
        const result = await connection.execute(
            `UPDATE volunteer_applications_123
             SET name = :name,
                 club_id = :club_id,
                 role = :role,
                 event_name = :event_name
             WHERE id = :id`,
            { id, name, club_id, role, event_name },
            { autoCommit: true }
        );
        if (result.rowsAffected === 0) {
            res.json({ success: false, message: 'No record found to update.' });
        } else {
            res.json({ success: true, message: 'Application updated successfully!' });
        }
    } catch (err) {
        console.error('Error updating data:', err);
        res.status(500).json({ success: false, message: 'Database update failed' });
    } finally {
        if (connection) await connection.close();
    }
});

// Delete volunteer application by ID
app.delete('/delete/:id', async (req, res) => {
    const { id } = req.params;
    let connection;
    try {
        connection = await oracledb.getConnection(dbConfig);
        const result = await connection.execute(
            `DELETE FROM volunteer_applications_123 WHERE id = :id`,
            { id: id },
            { autoCommit: true }
        );
        if (result.rowsAffected === 0) {
            res.json({ success: false, message: 'No record found to delete.' });
        } else {
            res.json({ success: true, message: 'Application deleted successfully!' });
        }
    } catch (err) {
        console.error('Error deleting data:', err);
        res.status(500).json({ success: false, message: 'Database deletion failed' });
    } finally {
        if (connection) await connection.close();
    }
});

// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
