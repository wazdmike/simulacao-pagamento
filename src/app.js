require('dotenv').config();
const express = require('express');
const { orderQueue } = require('./queue');

const app = express();
app.use(express.json());

app.post('/checkout', async (req, res) => {
  const { productId, email } = req.body;

  const order = {
    id: Date.now().toString(),
    productId,
    email
  };

  res.json({ message: 'pedido criado', order });
});

app.post('/webhook', async (req, res) => {
  const { order } = req.body;

  await orderQueue.add('process-order', order);

  res.sendStatus(200);
});

app.listen(3000, () => console.log('rodando na 3000'));