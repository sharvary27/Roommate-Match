import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from './app.module';
import { hashSecret } from './auth/password.util';
import { Preferences } from './preferences/preferences.entity';
import { Profile } from './profiles/profile.entity';
import { Importance, QuizAnswer } from './quiz/quiz-answer.entity';
import { QUESTION_IDS } from './quiz/quiz-questions';
import { User, UserType } from './users/user.entity';
import { Listing, RoomType } from './listings/listing.entity';

const COUNT = 30;
const CAMPUS = { lat: 42.0894, lng: -75.9695 };

const NAMES = [
  'Aisha', 'Ben', 'Chloe', 'Diego', 'Emma', 'Farah', 'Gabe', 'Hana', 'Ivan', 'Jia',
  'Kofi', 'Lena', 'Mateo', 'Nia', 'Omar', 'Priya', 'Quinn', 'Rosa', 'Sam', 'Tara',
  'Uma', 'Victor', 'Wen', 'Xavier', 'Yara', 'Zane', 'Ana', 'Leo', 'Mia', 'Noah',
];
const BIOS = [
  'Early riser, gym before class, tidy kitchen person.',
  'Night owl grad student. Quiet weekdays, social weekends.',
  'Love cooking and sharing meals. Looking for a chill place.',
  'Engineering major, mostly in the lab. Easygoing.',
  'Have a cat. Clean, friendly, respectful of space.',
  'Working remotely most days, so a quiet home matters.',
];
const AREAS = ['Near campus', 'Downtown', 'Vestal', 'Johnson City', 'West Side'];

const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = <T>(list: T[]) => list[rand(0, list.length - 1)];
const addDays = (isoDate: string, days: number) => {
  const d = new Date(isoDate);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10); // 'YYYY-MM-DD'
};
const randomImportance = () => {
  const r = Math.random();
  return r < 0.6 ? Importance.NICE : r < 0.9 ? Importance.IMPORTANT : Importance.DEALBREAKER;
};

async function main() {
  // Boots the app's modules + DB connection, without starting the HTTP server
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
  const db = app.get(DataSource);

  // Safe to run again: remove old seed users first (cascade deletes their data)
  await db.query(`DELETE FROM users WHERE email LIKE 'seed%@binghamton.edu'`);

  const passwordHash = await hashSecret('password123'); // hash once, reuse (it's test data)

  for (let i = 1; i <= COUNT; i++) {
    const user = await db.getRepository(User).save({
      email: `seed${i}@binghamton.edu`,
      passwordHash,
      emailVerified: true,
      type: Math.random() < 0.7 ? UserType.SEEKER : UserType.HOST,
    });

    await db.getRepository(Profile).save({
      userId: user.id,
      name: NAMES[(i - 1) % NAMES.length],
      age: rand(19, 30),
      school: 'Binghamton University',
      bio: pick(BIOS),
    });

    const budgetMin = rand(8, 18) * 50; // $400–900
    const moveInFrom = addDays('2027-01-01', rand(0, 40));
    await db.getRepository(Preferences).save({
      userId: user.id,
      budgetMin,
      budgetMax: budgetMin + rand(4, 10) * 50, // +$200–500
      moveInFrom,
      moveInTo: addDays(moveInFrom, rand(30, 60)),
      leaseMonths: pick([6, 9, 12]),
      location: {
        type: 'Point',
        coordinates: [
          CAMPUS.lng + (Math.random() - 0.5) * 0.12, // ± ~5 km
          CAMPUS.lat + (Math.random() - 0.5) * 0.1,
        ],
      },
      radiusKm: rand(5, 15),
      areaLabel: pick(AREAS),
    });

    if (user.type === UserType.HOST) {
      await db.getRepository(Listing).save({
        hostId: user.id,
        title: pick([
          'Sunny room in a 3BR near campus',
          'Private room, quiet street',
          'Big room in a shared house downtown',
          'Furnished room, 5 min to the bus',
        ]),
        rent: budgetMin + rand(0, 6) * 50,
        utilitiesIncluded: Math.random() < 0.5,
        roomType: pick([RoomType.PRIVATE_ROOM, RoomType.PRIVATE_ROOM, RoomType.SHARED_ROOM]),
        privateBathroom: Math.random() < 0.3,
        furnished: Math.random() < 0.6,
        availableFrom: moveInFrom,
        leaseMonths: pick([6, 9, 12]),
        description: 'Washer/dryer in unit, close to the Blue bus line.',
      });
    }

    await db.getRepository(QuizAnswer).save(
      QUESTION_IDS.map((questionId) => ({
        userId: user.id,
        questionId,
        answer: rand(1, 5),
        importance: randomImportance(),
      })),
    );
  }

  console.log(`✅ Seeded ${COUNT} users: seed1..seed${COUNT}@binghamton.edu / password123`);
  await app.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});