const request = require('supertest');
const express = require('express');
const app = require('./server'); // <-- Import your server.js (make sure it exports the app)

describe('Express server', () => {
  test('responds to GET / with status 200', async () => {
    const response = await request(app).get('/');
    expect(response.statusCode).toBe(200);
    expect(response.text).toBe('Hello Phreddit!'); // or whatever your root route sends
  });
});
