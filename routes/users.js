var express = require('express');
var router = express.Router();
let { getMaxID } = require('../utils/IdHandler');

// In-memory storage for users
let users = [];

// Make users array accessible for enable/disable endpoints
router.users = users;

// GET all users
router.get('/', function (req, res, next) {
  let result = users.filter(function (e) {
    return !e.isDeleted;
  });
  res.send(result);
});

// GET user by ID
router.get('/:id', function (req, res, next) {
  let result = users.find(function (e) {
    return e.id == req.params.id && !e.isDeleted;
  });
  if (result) {
    res.send(result);
  } else {
    res.status(404).send({
      "message": "id not found"
    });
  }
});

// POST - Create new user
router.post('/', function (req, res, next) {
  // Validate required fields
  if (!req.body.username || req.body.username.trim() === '') {
    return res.status(400).send({
      "message": "username is required and cannot be empty"
    });
  }

  if (!req.body.password || req.body.password.trim() === '') {
    return res.status(400).send({
      "message": "password is required and cannot be empty"
    });
  }

  if (!req.body.email || req.body.email.trim() === '') {
    return res.status(400).send({
      "message": "email is required and cannot be empty"
    });
  }

  // Check if username already exists (unique constraint)
  let existingUserByUsername = users.find(function (e) {
    return e.username === req.body.username.trim() && !e.isDeleted;
  });
  if (existingUserByUsername) {
    return res.status(400).send({
      "message": "username must be unique"
    });
  }

  // Check if email already exists (unique constraint)
  let existingUserByEmail = users.find(function (e) {
    return e.email === req.body.email.trim() && !e.isDeleted;
  });
  if (existingUserByEmail) {
    return res.status(400).send({
      "message": "email must be unique"
    });
  }

  // Validate role if provided
  if (req.body.role) {
    // Note: In a real app, you'd check if role exists in roles collection
    // For now, we'll just accept any role ID
  }

  // Validate loginCount if provided
  let loginCount = 0;
  if (req.body.loginCount !== undefined) {
    loginCount = parseInt(req.body.loginCount);
    if (isNaN(loginCount) || loginCount < 0) {
      return res.status(400).send({
        "message": "loginCount must be a non-negative integer"
      });
    }
  }

  let newUser = {
    id: getMaxID(users) + 1,
    username: req.body.username.trim(),
    password: req.body.password.trim(),
    email: req.body.email.trim(),
    fullName: req.body.fullName ? req.body.fullName.trim() : "",
    avatarUrl: req.body.avatarUrl ? req.body.avatarUrl.trim() : "https://i.sstatic.net/l60Hf.png",
    status: req.body.status !== undefined ? req.body.status : false,
    role: req.body.role || null,
    loginCount: loginCount,
    creationAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDeleted: false
  };

  users.push(newUser);
  res.send(newUser);
});

// PUT - Update user
router.put('/:id', function (req, res, next) {
  let id = req.params.id;
  let result = users.find(function (e) {
    return e.id == id && !e.isDeleted;
  });

  if (!result) {
    return res.status(404).send({
      "message": "id not found"
    });
  }

  // If username is being updated, check uniqueness
  if (req.body.username !== undefined) {
    if (!req.body.username || req.body.username.trim() === '') {
      return res.status(400).send({
        "message": "username cannot be empty"
      });
    }
    let existingUser = users.find(function (e) {
      return e.id != id && e.username === req.body.username.trim() && !e.isDeleted;
    });
    if (existingUser) {
      return res.status(400).send({
        "message": "username must be unique"
      });
    }
    result.username = req.body.username.trim();
  }

  // If email is being updated, check uniqueness
  if (req.body.email !== undefined) {
    if (!req.body.email || req.body.email.trim() === '') {
      return res.status(400).send({
        "message": "email cannot be empty"
      });
    }
    let existingUser = users.find(function (e) {
      return e.id != id && e.email === req.body.email.trim() && !e.isDeleted;
    });
    if (existingUser) {
      return res.status(400).send({
        "message": "email must be unique"
      });
    }
    result.email = req.body.email.trim();
  }

  if (req.body.password !== undefined) {
    result.password = req.body.password.trim();
  }

  if (req.body.fullName !== undefined) {
    result.fullName = req.body.fullName.trim();
  }

  if (req.body.avatarUrl !== undefined) {
    result.avatarUrl = req.body.avatarUrl.trim();
  }

  if (req.body.status !== undefined) {
    result.status = req.body.status;
  }

  if (req.body.role !== undefined) {
    result.role = req.body.role;
  }

  if (req.body.loginCount !== undefined) {
    let loginCount = parseInt(req.body.loginCount);
    if (isNaN(loginCount) || loginCount < 0) {
      return res.status(400).send({
        "message": "loginCount must be a non-negative integer"
      });
    }
    result.loginCount = loginCount;
  }

  result.updatedAt = new Date().toISOString();
  res.send(result);
});

// DELETE - Soft delete user
router.delete('/:id', function (req, res, next) {
  let id = req.params.id;
  let result = users.find(function (e) {
    return e.id == id && !e.isDeleted;
  });

  if (result) {
    result.isDeleted = true;
    result.updatedAt = new Date().toISOString();
    res.send(result);
  } else {
    res.status(404).send({
      "message": "id not found"
    });
  }
});

// POST /enable - Enable user by email and username
router.post('/enable', function (req, res, next) {
  if (!req.body.email || !req.body.username) {
    return res.status(400).send({
      "message": "email and username are required"
    });
  }

  let user = users.find(function (e) {
    return e.email === req.body.email.trim() &&
           e.username === req.body.username.trim() &&
           !e.isDeleted;
  });

  if (!user) {
    return res.status(404).send({
      "message": "User not found with provided email and username"
    });
  }

  user.status = true;
  user.updatedAt = new Date().toISOString();
  res.send(user);
});

// POST /disable - Disable user by email and username
router.post('/disable', function (req, res, next) {
  if (!req.body.email || !req.body.username) {
    return res.status(400).send({
      "message": "email and username are required"
    });
  }

  let user = users.find(function (e) {
    return e.email === req.body.email.trim() &&
           e.username === req.body.username.trim() &&
           !e.isDeleted;
  });

  if (!user) {
    return res.status(404).send({
      "message": "User not found with provided email and username"
    });
  }

  user.status = false;
  user.updatedAt = new Date().toISOString();
  res.send(user);
});

module.exports = router;
