import request from 'supertest';
import  app  from '../src/app';
import { prisma } from '../src/config/prisma';

export const resetDB = async () => {
    await prisma.transaction.deleteMany();
    await prisma.wallet.deleteMany();
    await prisma.user.deleteMany();
}

export const api = request(app);