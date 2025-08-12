import mongoose from 'mongoose';

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error('FATAL ERROR: MONGO_URI is not defined in your .env file.');
    process.exit(1);
  }

  try {
    // With modern versions of Mongoose (v6+) and the underlying MongoDB Node.js driver,
    // the connection options are streamlined. You often don't need to pass any
    // options for a standard connection as the defaults are robust.
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`\n✅ MongoDB Connected: ${conn.connection.host}\n`);
  } catch (error) {
    // Handle specific, common connection errors with helpful hints.
    if (error.name === 'MongoServerError' && error.code === 8000) {
      console.error(
        `\n❌ Authentication Failed: Could not connect to MongoDB Atlas.` +
        `\n[HINT] The error 'bad auth : authentication failed' (code: 8000) indicates that the username or password in your .env file is incorrect.` +
        `\n1. Please verify the credentials in 'backend/.env'.` +
        `\n2. If you are unsure, reset the password for your database user in the MongoDB Atlas UI under 'Database Access'.` +
        `\n3. Ensure any special characters in your password are URL-encoded.`
      );
    } else if (error.name === 'MongooseServerSelectionError') {
      console.error(
        `\n❌ Connection Failed: Could not connect to any server in your MongoDB Atlas cluster.` +
        `\n[HINT] This usually means your current IP address is not whitelisted in Atlas, or there's a network issue (like a firewall or VPN blocking the connection).`
      );
    }

    console.error('\nFull Error Details:', error);
    process.exit(1);
  }
};

export default connectDB;
