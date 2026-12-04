'use strict';

const { spawn } = require('child_process');
const crypto = require('crypto');
const path = require('path');
const { io } = require('socket.io-client');

const PORT = 19001;
const URL = `http://127.0.0.1:${PORT}`;
const FILE = __filename;
const NAMESPACE = crypto.createHash('md5').update(FILE).digest('hex');

// Resolves to the first log line, or rejects if the server refuses the socket
function readLine(cookie) {
  const socket = io(`${URL}/${NAMESPACE}`, {
    transports: ['websocket'],
    reconnection: false,
    extraHeaders: cookie ? { cookie } : {},
  });
  return new Promise((resolve, reject) => {
    socket.on('line', resolve);
    socket.on('connect_error', reject);
  }).finally(() => socket.close());
}

describe('authorization', () => {
  let server;

  before(async () => {
    server = spawn(process.execPath, [
      path.join(__dirname, '..', 'bin', 'frontail'),
      ...['-h', '127.0.0.1', '-p', PORT, '-U', 'user', '-P', 'pass', FILE],
    ]);
    for (let i = 0; i < 50; i += 1) {
      try {
        await fetch(URL);
        return;
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 30));
      }
    }
    throw new Error('server did not start');
  });

  after(() => server.kill());

  it('should not stream logs without a session', () =>
    readLine().should.be.rejectedWith('No cookie in header'));

  it('should not give a session to unauthorized users', async () => {
    const res = await fetch(URL);

    res.status.should.equal(401);
    (res.headers.get('set-cookie') === null).should.equal(true);
  });

  it('should stream logs to authorized users', async () => {
    const res = await fetch(URL, {
      headers: { authorization: `Basic ${btoa('user:pass')}` },
    });
    const line = await readLine(res.headers.get('set-cookie').split(';')[0]);

    line.should.be.a.String();
  });
});
