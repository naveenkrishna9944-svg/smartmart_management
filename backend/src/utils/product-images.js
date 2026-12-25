const mongoose = require('mongoose');

const BUCKET_NAME = 'product_images';

function getBucket() {
  const db = mongoose.connection.db;
  if (!db) throw new Error('MongoDB must be connected before accessing product images.');
  return new mongoose.mongo.GridFSBucket(db, { bucketName: BUCKET_NAME });
}

function storeProductImage(file, filename, contentType) {
  return new Promise((resolve, reject) => {
    const stream = getBucket().openUploadStream(filename, { metadata: { contentType } });
    stream.once('error', reject);
    stream.once('finish', resolve);
    stream.end(file.buffer);
  });
}

function findProductImage(filename) {
  return getBucket().find({ filename }).sort({ uploadDate: -1 }).limit(1).toArray();
}

function openProductImage(id) {
  return getBucket().openDownloadStream(id);
}

module.exports = { storeProductImage, findProductImage, openProductImage };
