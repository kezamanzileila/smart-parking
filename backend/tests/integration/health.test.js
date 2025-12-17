import request from 'supertest';
import app from '../../src/server.js';

describe('Health Check Endpoints', () => {
    describe('GET /health', () => {
        it('should return 200 and health status', async () => {
            const response = await request(app).get('/health');

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('status', 'OK');
            expect(response.body).toHaveProperty('timestamp');
            expect(response.body).toHaveProperty('uptime');
        });
    });

    describe('GET /api/status', () => {
        it('should return detailed system status', async () => {
            const response = await request(app).get('/api/status');

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('status');
            expect(response.body).toHaveProperty('database');
            expect(response.body).toHaveProperty('memory');
            expect(response.body.database).toHaveProperty('connected');
        });
    });
});
