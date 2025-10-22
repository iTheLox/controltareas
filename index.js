const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./db');
const tasksRoutes = require('./routes/tasks');

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

app.use('/tasks', tasksRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});
