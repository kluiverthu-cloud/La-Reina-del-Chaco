const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkSubscribers() {
    try {
        const count = await prisma.newsletterSubscriber.count();
        console.log(`Total subscribers: ${count}`);

        if (count > 0) {
            const subscribers = await prisma.newsletterSubscriber.findMany({
                orderBy: { created_at: 'desc' },
                take: 5
            });
            console.log('Recent subscribers:');
            console.table(subscribers);
        } else {
            console.log('No subscribers found in the database.');
        }
    } catch (error) {
        console.error('Error checking subscribers:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkSubscribers();
