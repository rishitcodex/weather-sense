require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const Redis = require('ioredis');
const amqp = require('amqplib');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5002;
const REDIS_URL = process.env.REDIS_URL || 'redis://redis:6379';
const RABBIT_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmq:5672';
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwt';
const CACHE_TTL = process.env.CACHE_TTL_SECONDS || 300;

const redis = new Redis(REDIS_URL);
let channel;

// 🧩 Connect to RabbitMQ
async function connectRabbit() {
  const conn = await amqp.connect(RABBIT_URL);
  channel = await conn.createChannel();
  await channel.assertExchange('events', 'topic', { durable: true });
  console.log('✅ Weather service connected to RabbitMQ');
}
connectRabbit().catch(console.error);

// ☁️ Get current weather
app.get('/current', async (req, res) => {
  const { city } = req.query;
  const auth = req.headers.authorization;

  if (!auth) return res.status(401).json({ error: 'no_token' });

  try {
    jwt.verify(auth.split(' ')[1], JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ error: 'invalid_token' });
  }

  if (!city) return res.status(400).json({ error: 'city_required' });

  try {
    // Check cache
    const cached = await redis.get(city);
    if (cached) {
      console.log(`🌤 Cache hit for ${city}`);
      return res.json({ source: 'cache', data: JSON.parse(cached) });
    }

    // Fetch from API
    const options = {
      method: 'GET',
      url: 'https://weatherapi-com.p.rapidapi.com/current.json',
      params: { q: city },
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'weatherapi-com.p.rapidapi.com'
      }
    };

    const response = await axios.request(options);
    const data = response.data;

    // Store in cache
    await redis.set(city, JSON.stringify(data), 'EX', CACHE_TTL);

    // Publish event to RabbitMQ
    channel.publish('events', 'weather.requested', Buffer.from(JSON.stringify({
      city,
      time: new Date(),
    })));

    res.json({ source: 'api', data });
  } catch (err) {
    console.error('weather error:', err.message);
    res.status(500).json({ error: 'weather_failed' });
  }
});

app.listen(PORT, () => console.log(`Weather service running on port ${PORT}`));
