import pool from '../../src/config/database.js';

describe('Database Connection', () => {
    afterAll(async () => {
        await pool.end();
    });

    it('should connect to database successfully', async () => {
        const result = await pool.query('SELECT 1 as value');
        expect(result.rows[0].value).toBe(1);
    });

    it('should return current timestamp', async () => {
        const result = await pool.query('SELECT NOW() as time');
        expect(result.rows[0].time).toBeInstanceOf(Date);
    });

    it('should handle query errors gracefully', async () => {
        await expect(
            pool.query('SELECT * FROM non_existent_table')
        ).rejects.toThrow();
    });
});
