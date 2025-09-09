const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const express = require('express');
const bodyParser = require('body-parser');
const db = require('./models');

const app = express();

app.use(bodyParser.json());
app.use(express.static(`${__dirname}/static`));

app.get('/api/games', (req, res) => db.Game.findAll()
  .then((games) => res.send(games))
  .catch((err) => {
    console.log('There was an error querying games', JSON.stringify(err));
    return res.send(err);
  }));

app.post('/api/games', (req, res) => {
  const { publisherId, name, platform, storeId, bundleId, appVersion, isPublished } = req.body;
  return db.Game.create({ publisherId, name, platform, storeId, bundleId, appVersion, isPublished })
    .then((game) => res.send(game))
    .catch((err) => {
      console.log('***There was an error creating a game', JSON.stringify(err));
      return res.status(400).send(err);
    });
});

app.delete('/api/games/:id', (req, res) => {
  // eslint-disable-next-line radix
  const id = parseInt(req.params.id);
  return db.Game.findByPk(id)
    .then((game) => game.destroy({ force: true }))
    .then(() => res.send({ id }))
    .catch((err) => {
      console.log('***Error deleting game', JSON.stringify(err));
      res.status(400).send(err);
    });
});

app.put('/api/games/:id', (req, res) => {
  // eslint-disable-next-line radix
  const id = parseInt(req.params.id);
  return db.Game.findByPk(id)
    .then((game) => {
      const { publisherId, name, platform, storeId, bundleId, appVersion, isPublished } = req.body;
      return game.update({ publisherId, name, platform, storeId, bundleId, appVersion, isPublished })
        .then(() => res.send(game))
        .catch((err) => {
          console.log('***Error updating game', JSON.stringify(err));
          res.status(400).send(err);
        });
    });
});

app.post('/api/games/search', (req, res) => {
  const { name, platform } = req.body;
  const whereClause = {};

  console.log(name);
  const isValidString = (str) => typeof str === 'string' && str.trim() !== '';

  if (isValidString(name)) {
    whereClause.name = {
      [db.Sequelize.Op.like]: `%${name.trim()}%`,
    };
  }

  if (isValidString(platform)) {
    whereClause.platform = platform.trim();
  }

  return db.Game.findAll({
    where: whereClause,
  })
    .then((games) => res.send(games))
    .catch((err) => {
      console.log('There was an error searching games', JSON.stringify(err));
      return res.status(400);
    });
});

app.post('/api/games/populate', async (req, res) => {
    try {

        const IOS_POPULAR_GAMES_URL = 'https://wizz-technical-test-dev.s3.eu-west-3.amazonaws.com/ios.top100.json';
        const ANDROID_POPULAR_GAMES_URL = 'https://wizz-technical-test-dev.s3.eu-west-3.amazonaws.com/android.top100.json';

        const loadGamesFromUrl = async (url, platform, limit = 100) => {
            const response = await fetch(url);
            const data = await response.json();
            const games = (Array.isArray(data) ? data.flat() : (data.games || []))
                .map(data => ({
                    platform: platform,
                    publisherId: data.publisher_id,
                    name: data.name,
                    storeId: data.id,
                    bundleId: data.bundle_id,
                    appVersion: data.version,
                    isPublished: true,
                }))
                .filter((p) => p.storeId)
                .slice(0, limit);
            return games;
        }

        const [iosGames, androidGames] = await Promise.all([
            loadGamesFromUrl(IOS_POPULAR_GAMES_URL, 'ios'),
            loadGamesFromUrl(ANDROID_POPULAR_GAMES_URL, 'android'),
        ]);

        const allGames = [...iosGames, ...androidGames];

        const upsertedGames = [];
        for (const gameData of allGames) {
            const [game, created] = await db.Game.findOrCreate({
                where: {
                    platform: gameData.platform,
                    storeId: gameData.storeId,
                },
                defaults: gameData,
            });
            if (!created) {
                await game.update(gameData);
            }
            upsertedGames.push(game);
        }
        return res.json({ insertedOrUpdated: upsertedGames.length });
    } catch (e) {
        console.error('***Error populating games', e);
        return res.status(500).json({ error: 'populate_failed' });
    }
});

app.listen(3000, () => {
  console.log('Server is up on port 3000');
});

module.exports = app;
