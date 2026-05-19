const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const generateKeys = () => {
  const privateKeyPath = path.join(__dirname, '..', 'private.pem');
  const publicKeyPath = path.join(__dirname, '..', 'public.pem');

  if (fs.existsSync(privateKeyPath) && fs.existsSync(publicKeyPath)) {
    return;
  }

  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: {
      type: 'pkcs1',
      format: 'pem'
    },
    privateKeyEncoding: {
      type: 'pkcs1',
      format: 'pem'
    }
  });

  fs.writeFileSync(publicKeyPath, publicKey);
  fs.writeFileSync(privateKeyPath, privateKey);
  console.log('RSA key pair generated successfully.');
};

module.exports = generateKeys;
