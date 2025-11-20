require('dotenv').config();
const amqp = require('amqplib');

async function start() {
  const conn = await amqp.connect(process.env.RABBITMQ_URL);
  const ch = await conn.createChannel();
  await ch.assertExchange('events', 'topic', { durable: true });

  const q = await ch.assertQueue('notifications_queue', { durable: true });
  await ch.bindQueue(q.queue, 'events', 'user.*');
  await ch.bindQueue(q.queue, 'events', 'weather.requested');

  console.log('Notifications worker: listening for messages...');
  ch.consume(q.queue, (msg) => {
    if (!msg) return;
    const key = msg.fields.routingKey;
    const payload = JSON.parse(msg.content.toString());
    console.log(`[Worker] Event: ${key}`, payload);
    ch.ack(msg);
  });
}

start().catch(console.error);
