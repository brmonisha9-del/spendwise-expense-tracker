const dns = require('dns');
const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('PASTE_YOUR_MONGODB_ATLAS_URI_HERE')) {
    throw new Error(
      'MONGODB_URI is missing in backend/.env. Paste your MongoDB Atlas connection string first.'
    );
  }

  let conn;
  try {
    conn = await mongoose.connect(uri);
  } catch (err) {
    // Workaround for Node.js DNS defaulting to 127.0.0.1 on some Windows setups
    if (
      uri.startsWith('mongodb+srv://') &&
      err.code === 'ECONNREFUSED' &&
      err.syscall === 'querySrv'
    ) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      conn = await mongoose.connect(uri);
    } else {
      throw err;
    }
  }

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
}

module.exports = connectDB;
