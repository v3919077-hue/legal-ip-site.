const express = require('express');
const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '10kb' }));

const records = [];
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

function requireAdmin(req, res, next) {
  const [scheme, encoded] = (req.headers.authorization || '').split(' ');
  let password = '';
  try {
    if (scheme === 'Basic' && encoded) {
      const decoded = Buffer.from(encoded, 'base64').toString('utf8');
      password = decoded.slice(decoded.indexOf(':') + 1);
    }
  } catch {}
  if (!ADMIN_PASSWORD || scheme !== 'Basic' || password !== ADMIN_PASSWORD) {
    res.set('WWW-Authenticate', 'Basic realm="Diagnostics admin"');
    return res.status(401).send('Потрібна авторизація');
  }
  next();
}

app.get('/', (req, res) => res.sendFile(__dirname + '/index.html'));

app.post('/api/consent', (req, res) => {
  if (req.body?.consent !== true) return res.status(400).json({error:'Потрібна явна згода'});
  records.unshift({ip: req.ip || 'невідомо', consentedAt: new Date().toISOString()});
  if (records.length > 500) records.length = 500;
  res.json({ok:true});
});

app.get('/admin', requireAdmin, (req, res) => {
  res.type('html').send(`<!doctype html><html lang="uk"><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Панель діагностики</title>
  <style>body{font:16px system-ui;margin:24px;background:#f4f6f8;color:#17202a}
  main{max-width:850px;margin:auto;background:white;padding:24px;border-radius:14px}
  table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:10px;border-bottom:1px solid #ddd}</style>
  <main><h1>Панель технічної діагностики</h1>
  <p>Тут лише записи, створені після явної згоди відвідувача. Дані зберігаються
  в пам’яті сервера й можуть зникнути після перезапуску.</p>
  <button onclick="load()">Оновити</button><p id="status"></p>
  <table><thead><tr><th>IP-адреса</th><th>Час згоди (UTC)</th></tr></thead><tbody id="rows"></tbody></table>
  <script>
  async function load(){const s=document.getElementById('status');
  try{const r=await fetch('/api/records');if(!r.ok)throw Error('Помилка завантаження');
  const data=await r.json(), body=document.getElementById('rows');body.replaceChildren();
  for(const x of data){const tr=document.createElement('tr'),a=document.createElement('td'),b=document.createElement('td');
  a.textContent=x.ip;b.textContent=x.consentedAt;tr.append(a,b);body.append(tr)}
  s.textContent='Записів: '+data.length}catch(e){s.textContent=e.message}}
  load();</script></main></html>`);
});

app.get('/api/records', requireAdmin, (req, res) => res.json(records));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Listening on ${port}`));
