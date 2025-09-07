import dotenv from 'dotenv';

dotenv.config({ path: '.env' })

export const Config = {
    db: {
        url: process.env.DB_URL
    },
    redis: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT
    },
    jwt: {
        secret: process.env.JWT_SECRET,
        expiresIn: process.env.JWT_EXPIRES_IN
    },
    cors: {
        origin: process.env.CORS_ORIGIN,
        methods: process.env.CORS_METHODS
    },
    environment: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 3000
}