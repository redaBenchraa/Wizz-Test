const request = require('supertest');
const assert = require('assert');
const nock = require('nock');
const app = require('../index');

/**
 * Testing create game endpoint
 */
describe('POST /api/games', () => {
  const data = {
    publisherId: '1234567890',
    name: 'Test App',
    platform: 'ios',
    storeId: '1234',
    bundleId: 'test.bundle.id',
    appVersion: '1.0.0',
    isPublished: true,
  };
  it('respond with 200 and an object that matches what we created', (done) => {
    request(app)
      .post('/api/games')
      .send(data)
      .set('Accept', 'application/json')
      .expect('Content-Type', /json/)
      .expect(200)
      .end((err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.body.publisherId, '1234567890');
        assert.strictEqual(result.body.name, 'Test App');
        assert.strictEqual(result.body.platform, 'ios');
        assert.strictEqual(result.body.storeId, '1234');
        assert.strictEqual(result.body.bundleId, 'test.bundle.id');
        assert.strictEqual(result.body.appVersion, '1.0.0');
        assert.strictEqual(result.body.isPublished, true);
        done();
      });
  });
});

/**
 * Testing get all games endpoint
 */
describe('GET /api/games', () => {
  it('respond with json containing a list that includes the game we just created', (done) => {
    request(app)
      .get('/api/games')
      .set('Accept', 'application/json')
      .expect('Content-Type', /json/)
      .expect(200)
      .end((err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.body[0].publisherId, '1234567890');
        assert.strictEqual(result.body[0].name, 'Test App');
        assert.strictEqual(result.body[0].platform, 'ios');
        assert.strictEqual(result.body[0].storeId, '1234');
        assert.strictEqual(result.body[0].bundleId, 'test.bundle.id');
        assert.strictEqual(result.body[0].appVersion, '1.0.0');
        assert.strictEqual(result.body[0].isPublished, true);
        done();
      });
  });
});

/**
 * Testing update game endpoint
 */
describe('PUT /api/games/1', () => {
  const data = {
    id: 1,
    publisherId: '999000999',
    name: 'Test App Updated',
    platform: 'android',
    storeId: '5678',
    bundleId: 'test.newBundle.id',
    appVersion: '1.0.1',
    isPublished: false,
  };
  it('respond with 200 and an updated object', (done) => {
    request(app)
      .put('/api/games/1')
      .send(data)
      .set('Accept', 'application/json')
      .expect('Content-Type', /json/)
      .expect(200)
      .end((err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.body.publisherId, '999000999');
        assert.strictEqual(result.body.name, 'Test App Updated');
        assert.strictEqual(result.body.platform, 'android');
        assert.strictEqual(result.body.storeId, '5678');
        assert.strictEqual(result.body.bundleId, 'test.newBundle.id');
        assert.strictEqual(result.body.appVersion, '1.0.1');
        assert.strictEqual(result.body.isPublished, false);
        done();
      });
  });
});

/**
 * Testing update game endpoint
 */
describe('DELETE /api/games/1', () => {
  it('respond with 200', (done) => {
    request(app)
      .delete('/api/games/1')
      .set('Accept', 'application/json')
      .expect('Content-Type', /json/)
      .expect(200)
      .end((err) => {
        if (err) return done(err);
        done();
      });
  });
});

/**
 * Testing get all games endpoint
 */
describe('GET /api/games', () => {
  it('respond with json containing no games', (done) => {
    request(app)
      .get('/api/games')
      .set('Accept', 'application/json')
      .expect('Content-Type', /json/)
      .expect(200)
      .end((err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.body.length, 0);
        done();
      });
  });
});

/**
 * Testing search games endpoint
 */

describe('POST /api/games/search', () => {
  const games = [
    { publisherId: '1',
      name: 'Alpha',
      platform: 'android',
      storeId: 'a1',
      bundleId: 'alpha.bundle',
      appVersion: '1.0.0',
      isPublished: true,
    },
    { publisherId: '2',
      name: 'Beta',
      platform: 'android',
      storeId: 'a2',
      bundleId: 'beta.bundle',
      appVersion: '1.0.1',
      isPublished: true,
    },
    { publisherId: '3',
      name: 'Gamma',
      platform: 'ios',
      storeId: 'i1',
      bundleId: 'gamma.bundle',
      appVersion: '2.0.0',
      isPublished: true,
    },
    { publisherId: '4',
      name: 'Delta',
      platform: 'ios',
      storeId: 'i2',
      bundleId: 'delta.bundle',
      appVersion: '2.0.1',
      isPublished: true,
    },
    { publisherId: '5',
      name: 'Delta Two',
      platform: 'ios',
      storeId: 'i2',
      bundleId: 'delta.bundle',
      appVersion: '2.0.1',
      isPublished: true,
    },
  ];

  before((done) => {
    Promise.all(games.map((game) => request(app)
      .post('/api/games')
      .send(game)
      .set('Accept', 'application/json'))).then(() => done()).catch(done);
  });

  it('should return all games when no name or platform is sent', (done) => {
    request(app)
      .post('/api/games/search')
      .send({})
      .set('Accept', 'application/json')
      .expect('Content-Type', /json/)
      .expect(200)
      .end((err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.body.length, 5);
        done();
      });
  });

  it('should return all games when name and platform are not strings', (done) => {
    request(app)
      .post('/api/games/search')
      .send({ name: { like: 'Alpha' }, platform: { type: 'ios' } })
      .set('Accept', 'application/json')
      .expect('Content-Type', /json/)
      .expect(200)
      .end((err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.body.length, 5);
        done();
      });
  });

  it('should return games filtered by name', (done) => {
    request(app)
      .post('/api/games/search')
      .send({ name: 'Alpha' })
      .set('Accept', 'application/json')
      .expect('Content-Type', /json/)
      .expect(200)
      .end((err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.body.length, 1);
        assert.strictEqual(result.body[0].name, 'Alpha');
        done();
      });
  });

  it('should return games filtered by name (partial, trim and ignore case)', (done) => {
    request(app)
      .post('/api/games/search')
      .send({ name: ' pha ' })
      .set('Accept', 'application/json')
      .expect('Content-Type', /json/)
      .expect(200)
      .end((err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.body.length, 1);
        assert.strictEqual(result.body[0].name, 'Alpha');
        done();
      });
  });

  it('should return games filtered by platform', (done) => {
    request(app)
      .post('/api/games/search')
      .send({ platform: 'ios' })
      .set('Accept', 'application/json')
      .expect('Content-Type', /json/)
      .expect(200)
      .end((err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.body.length, 3);
        assert(result.body.every((game) => game.platform === 'ios'));
        done();
      });
  });

  it('should return games filtered by both name and platform', (done) => {
    request(app)
      .post('/api/games/search')
      .send({ name: 'Delta', platform: '  ios  ' })
      .set('Accept', 'application/json')
      .expect('Content-Type', /json/)
      .expect(200)
      .end((err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.body.length, 2);
        assert.strictEqual(result.body[0].name, 'Delta');
        assert.strictEqual(result.body[0].platform, 'ios');
        assert.strictEqual(result.body[1].name, 'Delta Two');
        assert.strictEqual(result.body[1].platform, 'ios');
        done();
      });
  });
});

/**
 * Testing populate games endpoint
 */
describe('POST /api/games/populate', () => {
  const iosGames = [
    {
      publisher_id: 'pub1',
      name: 'Game1',
      id: 'store1',
      bundle_id: 'bundle1',
      version: '1.0',
    },
  ];

  const androidGames = [
    {
      publisher_id: 'pub2',
      name: 'Game2',
      id: 'store2',
      bundle_id: 'bundle2',
      version: '2.0',
    },
  ];

  beforeEach(() => {
    nock('https://wizz-technical-test-dev.s3.eu-west-3.amazonaws.com')
      .get('/ios.top100.json')
      .reply(200, iosGames)
      .get('/android.top100.json')
      .reply(200, androidGames)
      .get('/ios.top100.json')
      .reply(200, iosGames)
      .get('/android.top100.json')
      .reply(200, androidGames);
  });

  afterEach(() => {
    nock.cleanAll();
  });

  it('should populate games from both sources', (done) => {
    request(app)
      .post('/api/games/populate')
      .set('Accept', 'application/json')
      .expect('Content-Type', /json/)
      .expect(200)
      .end((err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.body.insertedOrUpdated, 2);
        done();
      });
  });

  it('should be idempotent when called multiple times', (done) => {
    request(app)
      .post('/api/games/populate')
      .set('Accept', 'application/json')
      .expect(200)
      .end((err) => {
        if (err) return done(err);

        request(app)
          .post('/api/games/populate')
          .set('Accept', 'application/json')
          .expect(200)
          .end((err2, result2) => {
            if (err2) return done(err2);
            assert.strictEqual(result2.body.insertedOrUpdated, 2);
            done();
          });
      });
  });

  it('should handle API errors gracefully', (done) => {
    nock.cleanAll();
    nock('https://wizz-technical-test-dev.s3.eu-west-3.amazonaws.com')
      .get('/ios.top100.json')
      .replyWithError('API Error')
      .get('/android.top100.json')
      .replyWithError('API Error');

    request(app)
      .post('/api/games/populate')
      .set('Accept', 'application/json')
      .expect(500)
      .end((err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.body.error, 'populate_failed');
        done();
      });
  });
});
