'use strict';

const express = require('express');
const { connectDB } = require('./config/db');
const Profile = require('./models/Profile');

const app = express();
const port = process.env.PORT || 3000;

// set the view engine to ejs
app.set('view engine', 'ejs');

// parse JSON bodies
app.use(express.json());

// routes
app.use('/', require('./routes/web/profile.web.routes')());

// API v1 routes
app.use('/api/v1/profiles', require('./routes/api/profile.api.routes')());
app.use('/api/v1/users', require('./routes/api/user.api.routes')());
app.use('/api/v1/comments', require('./routes/api/comment.api.routes')());

// seed initial data
async function seedData() {
  const count = await Profile.countDocuments();
  if (count === 0) {
    await Profile.create({
      name: "A Martinez",
      description: "Adolph Larrue Martinez III.",
      mbti: "ISFJ",
      enneagram: "9w3",
      variant: "sp/so",
      tritype: 725,
      socionics: "SEE",
      sloan: "RCOEN",
      psyche: "FEVL",
      image: "https://soulverse.boo.world/images/1.png",
    });
    console.log('Seeded initial profile data');
  }
}

// start server only if not in test mode
if (process.env.NODE_ENV !== 'test') {
  (async function startServer() {
    await connectDB();
    await seedData();
    const server = app.listen(port);
    console.log('Express started. Listening on %s', port);
  })();
}

module.exports = app;
