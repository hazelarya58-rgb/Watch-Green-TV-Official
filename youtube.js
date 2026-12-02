// Vercel wrapper: reuses the original function in netlify/functions/youtube.js
const { handler } = require('../netlify/functions/youtube.js');
module.exports = async (req, res) => {
  const r = await handler({
    httpMethod: req.method,
    headers: req.headers || {},
    queryStringParameters: req.query || {},
    body: typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {})
  });
  res.status(r.statusCode || 200);
  Object.entries(r.headers || {}).forEach(([k, v]) => { if (!/^netlify-/i.test(k)) res.setHeader(k, v); });
  res.send(r.body);
};
