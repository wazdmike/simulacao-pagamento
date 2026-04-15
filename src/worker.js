const { Worker } = require('bullmq');
const { connection } = require('./queue');
const { buyKeyFromSupplier } = require('./services/supplier');
const { deliverKey } = require('./services/delivery');
const { encrypt } = require('./utils/crypto');

const worker = new Worker(
  'orders',
  async job => {
    const order = job.data;

    console.log('processando pedido', order.id);

    const key = await buyKeyFromSupplier(order.productId);
    const encryptedKey = encrypt(key);

    console.log('key criptografada:', encryptedKey);

    await deliverKey(order.email, key);

    console.log('pedido finalizado', order.id);
  },
  { connection }
);

worker.on('completed', job => {
  console.log(`job ${job.id} concluído`);
});

worker.on('failed', (job, err) => {
  console.log(`job ${job?.id} falhou:`, err.message);
});