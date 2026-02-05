const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');

// Test database connection
beforeAll(async () => {
    // Wait for MongoDB connection
    await new Promise((resolve) => {
        if (mongoose.connection.readyState === 1) {
            resolve();
        } else {
            mongoose.connection.once('connected', resolve);
        }
    });
});

// Clean up after tests
afterAll(async () => {
    await mongoose.connection.close();
});

describe('Smart Library API Tests', () => {

    // ============ Auth Tests ============
    describe('Authentication API', () => {

        // Test: Login with valid credentials
        describe('POST /auth/login', () => {
            it('should return 400 if username is missing', async () => {
                const res = await request(app)
                    .post('/auth/login')
                    .send({ password: 'testpassword' });

                expect(res.statusCode).toEqual(400);
                expect(res.body).toHaveProperty('error');
            });

            it('should return 400 if password is missing', async () => {
                const res = await request(app)
                    .post('/auth/login')
                    .send({ username: 'testuser' });

                expect(res.statusCode).toEqual(400);
                expect(res.body).toHaveProperty('error');
            });

            it('should return 401 for invalid credentials', async () => {
                const res = await request(app)
                    .post('/auth/login')
                    .send({
                        username: 'nonexistentuser',
                        password: 'wrongpassword'
                    });

                expect(res.statusCode).toEqual(401);
                expect(res.body).toHaveProperty('error');
            });
        });

        // Test: Registration
        describe('POST /auth/register', () => {
            it('should return 400 if username is too short', async () => {
                const res = await request(app)
                    .post('/auth/register')
                    .send({
                        username: 'ab',
                        password: 'password123'
                    });

                expect(res.statusCode).toEqual(400);
                expect(res.body).toHaveProperty('error');
            });

            it('should return 400 if password is too short', async () => {
                const res = await request(app)
                    .post('/auth/register')
                    .send({
                        username: 'testuser',
                        password: '12345'
                    });

                expect(res.statusCode).toEqual(400);
                expect(res.body).toHaveProperty('error');
            });
        });
    });

    // ============ Books Tests ============
    describe('Books API', () => {

        describe('GET /books', () => {
            it('should return array of books', async () => {
                const res = await request(app).get('/books');

                expect(res.statusCode).toEqual(200);
                expect(Array.isArray(res.body)).toBeTruthy();
            });

            it('should return books with required fields', async () => {
                const res = await request(app).get('/books');

                expect(res.statusCode).toEqual(200);

                if (res.body.length > 0) {
                    const book = res.body[0];
                    expect(book).toHaveProperty('_id');
                    expect(book).toHaveProperty('title');
                    expect(book).toHaveProperty('author');
                    expect(book).toHaveProperty('status');
                }
            });
        });

        describe('POST /books (Protected)', () => {
            it('should return 401 without authentication', async () => {
                const res = await request(app)
                    .post('/books')
                    .send({
                        title: 'Test Book',
                        author: 'Test Author'
                    });

                expect(res.statusCode).toEqual(401);
                expect(res.body).toHaveProperty('error');
            });

            it('should return 401 with invalid token', async () => {
                const res = await request(app)
                    .post('/books')
                    .set('Authorization', 'Bearer invalid_token')
                    .send({
                        title: 'Test Book',
                        author: 'Test Author'
                    });

                expect(res.statusCode).toEqual(401);
            });
        });
    });

    // ============ Health Check ============
    describe('Health Check', () => {
        it('should return OK status', async () => {
            const res = await request(app).get('/health');

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('status', 'OK');
            expect(res.body).toHaveProperty('timestamp');
        });
    });

    // ============ Root Endpoint ============
    describe('Root Endpoint', () => {
        it('should return API information', async () => {
            const res = await request(app).get('/');

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('message');
            expect(res.body).toHaveProperty('version');
            expect(res.body).toHaveProperty('endpoints');
        });
    });

    // ============ 404 Handler ============
    describe('404 Handler', () => {
        it('should return 404 for unknown routes', async () => {
            const res = await request(app).get('/unknown-route');

            expect(res.statusCode).toEqual(404);
            expect(res.body).toHaveProperty('error', 'Not Found');
        });
    });
});
