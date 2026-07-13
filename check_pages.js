const http = require('http');
const urls = ['http://localhost:3000/', 'http://localhost:3000/cafehours.html', 'http://localhost:3000/contact.html'];
let completed = 0;
urls.forEach(url => {
  http.get(url, res => {
    let len = 0;
    res.on('data', chunk => { len += chunk.length; });
    res.on('end', () => {
      console.log(url, '=>', res.statusCode, 'len=', len, 'type=', res.headers['content-type']);
      if (++completed === urls.length) process.exit(0);
    });
  }).on('error', err => {
    console.error('ERR', url, err.message);
    if (++completed === urls.length) process.exit(1);
  });
});
