# Boo Coding Assessment

A Node.js/Express backend API for a personality profile and commenting system with voting functionality.

## Tech Stack

- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database (using mongodb-memory-server for testing)
- **Mongoose** - ODM for MongoDB

  - Schema validation ensures data integrity
  - Built-in type casting and query building
  - Middleware hooks for pre/post operations
  - Virtual properties (e.g., `likesCount`) for computed fields

- **mongodb-memory-server** - In-memory MongoDB for testing

  - No external database setup required
  - Fast test execution with isolated database instances
  - Perfect for CI/CD pipelines and local development

- **Jest** - Testing framework

  - Zero configuration setup
  - Built-in assertions, mocking, and code coverage
  - Parallel test execution for speed
  - Excellent async/await support

- **Supertest** - HTTP assertions for testing
  - Fluent API for testing HTTP endpoints
  - Integrates seamlessly with Jest
  - Supports all HTTP methods and headers

## Project Structure

```
boo-coding-assessment/
├── app.js                          # Application entry point
├── config/
│   └── db.js                       # MongoDB connection setup
├── controllers/
│   ├── profile.controller.js       # Profile business logic
│   ├── user.controller.js          # User business logic
│   └── comment.controller.js       # Comment business logic
├── models/
│   ├── Profile.js                  # Profile schema
│   ├── User.js                     # User schema
│   └── Comment.js                  # Comment schema
├── routes/
│   ├── api/
│   │   ├── profile.api.routes.js   # Profile API routes
│   │   ├── user.api.routes.js      # User API routes
│   │   └── comment.api.routes.js   # Comment API routes
│   └── web/
│       └── profile.web.routes.js   # Web routes (renders views)
├── tests/
│   ├── setup.js                    # Test setup with MongoDB Memory Server
│   ├── profile.test.js             # Profile API tests
│   ├── user.test.js                # User API tests
│   └── comment.test.js             # Comment API tests
└── views/                          # EJS templates
```

## Installation

```bash
npm install
```

## Running the Application

```bash
npm start
```

The server will start on `http://localhost:3000`

## Running Tests

```bash
npm test
```

## API Versioning

All API endpoints are versioned with `/api/v1/` prefix. This approach provides:

- **Backward Compatibility** - Existing clients continue working when new versions are released
- **Gradual Migration** - Clients can migrate to new API versions at their own pace
- **Clear Deprecation Path** - Old versions can be deprecated with proper notice
- **Parallel Development** - New features can be developed in v2 without breaking v1

When breaking changes are needed, a new version (e.g., `/api/v2/`) will be introduced while maintaining the previous version for a deprecation period.

## API Endpoints

### Profiles

| Method | Endpoint               | Description          |
| ------ | ---------------------- | -------------------- |
| GET    | `/api/v1/profiles`     | Get all profiles     |
| GET    | `/api/v1/profiles/:id` | Get profile by ID    |
| POST   | `/api/v1/profiles`     | Create a new profile |

**Create Profile Request Body:**

```json
{
  "name": "John Doe",
  "description": "A brief description",
  "mbti": "INTJ",
  "enneagram": "5w6",
  "variant": "sp/so",
  "tritype": 513,
  "socionics": "ILE",
  "sloan": "RCOEI",
  "psyche": "VLFE"
}
```

### Users

| Method | Endpoint            | Description       |
| ------ | ------------------- | ----------------- |
| GET    | `/api/v1/users`     | Get all users     |
| GET    | `/api/v1/users/:id` | Get user by ID    |
| POST   | `/api/v1/users`     | Create a new user |

**Create User Request Body:**

```json
{
  "name": "John Doe"
}
```

### Comments

| Method | Endpoint                      | Description                               |
| ------ | ----------------------------- | ----------------------------------------- |
| GET    | `/api/v1/comments`            | Get all comments (with filtering/sorting) |
| GET    | `/api/v1/comments/:id`        | Get comment by ID                         |
| POST   | `/api/v1/comments`            | Create a new comment                      |
| POST   | `/api/v1/comments/:id/like`   | Like a comment                            |
| POST   | `/api/v1/comments/:id/unlike` | Unlike a comment                          |

**Create Comment Request Body:**

```json
{
  "profileId": "profile_object_id",
  "userId": "user_object_id",
  "title": "Great analysis",
  "description": "I agree with this assessment",
  "mbti": "INTP",
  "enneagram": "5w6",
  "zodiac": "Gemini"
}
```

**Query Parameters for GET /api/v1/comments:**

- `profileId` - Filter by profile ID
- `mbti` - Filter by MBTI type (INFP, INFJ, ENFP, ENFJ, INTJ, INTP, ENTP, ENTJ, ISFP, ISFJ, ESFP, ESFJ, ISTP, ISTJ, ESTP, ESTJ)
- `enneagram` - Filter by Enneagram type (1w2, 2w1, 2w3, 3w2, 3w4, 4w3, 4w5, 5w4, 5w6, 6w5, 6w7, 7w6, 7w8, 8w7, 8w9, 9w8, 9w1)
- `zodiac` - Filter by Zodiac sign (Aries, Taurus, Gemini, Cancer, Leo, Virgo, Libra, Scorpio, Sagittarius, Capricorn, Aquarius, Pisces)
- `sort` - Sort by `recent` (default) or `best` (most likes)

**Like/Unlike Request Body:**

```json
{
  "userId": "user_object_id"
}
```

## Features

- **Profile Management** - Create and view personality profiles
- **User Accounts** - Simple user creation (name only, no auth required)
- **Comments & Voting** - Users can comment on profiles with personality type votes
- **Like System** - Users can like/unlike comments
- **Filtering** - Filter comments by MBTI, Enneagram, or Zodiac
- **Sorting** - Sort comments by most recent or most liked
- **In-Memory Database** - Uses mongodb-memory-server for easy testing
