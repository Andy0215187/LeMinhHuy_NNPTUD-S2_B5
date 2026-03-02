var express = require('express');
var router = express.Router();
let { getMaxID } = require('../utils/IdHandler');

// In-memory storage for roles
let roles = [];

// GET all roles
router.get('/', function (req, res, next) {
  let result = roles.filter(function (e) {
    return !e.isDeleted;
  });
  res.send(result);
});

// GET role by ID
router.get('/:id', function (req, res, next) {
  let result = roles.find(function (e) {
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

// POST - Create new role
router.post('/', function (req, res, next) {
  // Validate required fields
  if (!req.body.name || req.body.name.trim() === '') {
    return res.status(400).send({
      "message": "name is required and cannot be empty"
    });
  }

  // Check if name already exists (unique constraint)
  let existingRole = roles.find(function (e) {
    return e.name === req.body.name.trim() && !e.isDeleted;
  });
  if (existingRole) {
    return res.status(400).send({
      "message": "name must be unique"
    });
  }

  let newRole = {
    id: getMaxID(roles) + 1,
    name: req.body.name.trim(),
    description: req.body.description ? req.body.description.trim() : "",
    creationAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDeleted: false
  };

  roles.push(newRole);
  res.send(newRole);
});

// PUT - Update role
router.put('/:id', function (req, res, next) {
  let id = req.params.id;
  let result = roles.find(function (e) {
    return e.id == id && !e.isDeleted;
  });

  if (!result) {
    return res.status(404).send({
      "message": "id not found"
    });
  }

  // If name is being updated, check uniqueness
  if (req.body.name !== undefined) {
    if (!req.body.name || req.body.name.trim() === '') {
      return res.status(400).send({
        "message": "name cannot be empty"
      });
    }
    let existingRole = roles.find(function (e) {
      return e.id != id && e.name === req.body.name.trim() && !e.isDeleted;
    });
    if (existingRole) {
      return res.status(400).send({
        "message": "name must be unique"
      });
    }
    result.name = req.body.name.trim();
  }

  if (req.body.description !== undefined) {
    result.description = req.body.description.trim();
  }

  result.updatedAt = new Date().toISOString();
  res.send(result);
});

// DELETE - Soft delete role
router.delete('/:id', function (req, res, next) {
  let id = req.params.id;
  let result = roles.find(function (e) {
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

module.exports = router;

