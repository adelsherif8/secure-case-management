import 'reflect-metadata';
import http from 'http';
import dotenv from 'dotenv';
import { AppDataSource } from './config/database';
import { requestHandler } from './app';

dotenv.config();

const port = process.env.PORT || 3000;

const server = http.createServer(requestHandler);

AppDataSource.initialize()
    .then(() => {
        console.log('Database connection initialized successfully');
        server.listen(port, () => {
            console.log(`[server]: Server is running at http://localhost:${port}`);
        });
    })
    .catch((err) => {
        console.error('Error during database initialization:', err);
    });
