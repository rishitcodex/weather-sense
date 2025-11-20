require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');
const amqp = require('amqplib');
const bcrypt = require('bcryptjs');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongo:27017/weathersensedb';
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwt';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '2h';

let db;
let channel;

// 🧩 MongoDB connection
async function connectDB() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  db = client.db();
  console.log('✅ Auth service connected to MongoDB');
}
connectDB().catch((err) => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});

// 🐇 RabbitMQ connection
async function connectRabbit() {
  const conn = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmq:5672');
  channel = await conn.createChannel();
  await channel.assertExchange('events', 'topic', { durable: true });
  console.log('✅ Auth service connected to RabbitMQ');
}
connectRabbit().catch((err) => {
  console.error('❌ RabbitMQ connection error:', err);
});

// 👤 Register new user
app.post('/register', async (req, res) => {
  try {
    const { Username, Password, Name, City } = req.body;

    if (!Username || !Password) {
      return res.status(400).json({ status: 'invalid_payload' });
    }

    const users = db.collection('users');
    const existing = await users.findOne({ Username });
    if (existing) {
      return res.status(409).json({ status: 'exists' });
    }

    const hashed = await bcrypt.hash(Password, 10);
    const newUser = { Username, Password: hashed, Name, City, createdAt: new Date() };
    await users.insertOne(newUser);

    // Publish event to RabbitMQ
    const payload = { Username, Name, City, createdAt: newUser.createdAt };
    channel.publish('events', 'user.created', Buffer.from(JSON.stringify(payload)));

    res.json({ status: 'created' });
  } catch (err) {
    console.error('register error', err);
    res.status(500).json({ status: 'error' });
  }
});

// 🔐 Login existing user
app.post('/login', async (req, res) => {
  try {
    const { Username, Password } = req.body;

    if (!Username || !Password) {
      return res.status(400).json({ status: 'invalid_payload' });
    }

    const users = db.collection('users');
    const user = await users.findOne({ Username });
    if (!user) {
      return res.status(401).json({ status: 'invalid_user' });
    }

    const match = await bcrypt.compare(Password, user.Password);
    if (!match) {
      return res.status(401).json({ status: 'invalid_password' });
    }

    // Issue JWT token
    const token = jwt.sign(
      { sub: user.Username, name: user.Name, city: user.City },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    // Publish event
    channel.publish('events', 'user.logged_in', Buffer.from(JSON.stringify({
      Username: user.Username,
      loginTime: new Date()
    })));

    res.json({
      status: 'successful',
      token,
      Username: user.Username,
      Name: user.Name,
      City: user.City
    });
  } catch (err) {
    console.error('login error', err);
    res.status(500).json({ status: 'error' });
  }
});

// 👥 Active Users
app.post('/activeUsers', async (req, res) => {
  try {
    const { Username } = req.body;
    const col = db.collection('activeUsers');
    await col.updateOne({ Username }, { $set: { Username, lastSeen: new Date() } }, { upsert: true });
    res.json({ status: 'added' });
  } catch (err) {
    res.status(500).json({ status: 'error' });
  }
});

app.get('/activeUsers', async (req, res) => {
  try {
    const col = db.collection('activeUsers');
    const users = await col.find().toArray();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'failed' });
  }
});

// 🚀 Start server
app.listen(PORT, () => console.log(`Auth Service running on port ${PORT}`));
