declare namespace NodeJS {
    interface ProcessEnv {
        PORT: string;
        DATABASE_URL: string;
        JWT_SECRET: string;
        JWT_EXPIRES_IN: string;
        NODE_ENV: 'development' | 'production' | 'test';
        EMAIL_HOST: string;
        EMAIL_PORT: string;
        EMAIL_USER: string;
        EMAIL_PASS: string;
        EMAIL_FROM: string;
    }
}