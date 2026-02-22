const crypto = require('crypto');

const SECRET = '99keys-subflex-2026';

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function verifyPassword(password, hash) {
  return hashPassword(password) === hash;
}

function createToken(payload) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const headerEncoded = Buffer.from(JSON.stringify(header)).toString('base64');
  const payloadEncoded = Buffer.from(JSON.stringify(payload)).toString('base64');

  const signature = crypto
    .createHmac('sha256', SECRET)
    .update(`${headerEncoded}.${payloadEncoded}`)
    .digest('base64');

  return `${headerEncoded}.${payloadEncoded}.${signature}`;
}

function verifyToken(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const [headerEncoded, payloadEncoded, signatureProvided] = parts;

    const signatureCalculated = crypto
      .createHmac('sha256', SECRET)
      .update(`${headerEncoded}.${payloadEncoded}`)
      .digest('base64');

    if (signatureProvided !== signatureCalculated) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(payloadEncoded, 'base64').toString());
    return payload;
  } catch (err) {
    return null;
  }
}

function extractUser(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);
  return verifyToken(token);
}

module.exports = {
  hashPassword,
  verifyPassword,
  createToken,
  verifyToken,
  extractUser
};
