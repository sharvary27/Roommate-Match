import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { PreferencesService } from '../preferences/preferences.service';
import { QuizService } from '../quiz/quiz.service';
import { scoreCompatibility } from '../quiz/scoring';
import { UsersService } from '../users/users.service';

export interface ListingSummary {
  title: string;
  rent: number;
  utilitiesIncluded: boolean;
  roomType: 'private_room' | 'shared_room' | 'entire_place';
  privateBathroom: boolean;
  furnished: boolean;
  availableFrom: string;      // 'YYYY-MM-DD'
  leaseMonths: number | null;
  description: string;
  photoUrls: string[];
}

export interface Candidate {
  userId: string;
  type: string;
  name: string;
  age: number;
  occupation: string | null;
  school: string | null;
  bio: string;
  photoUrls: string[];
  areaLabel: string | null;
  budgetMin: number;
  budgetMax: number;
  moveInFrom: string;
  moveInTo: string;
  distanceKm: number;
  listing: ListingSummary | null;   // null for seekers, or hosts without a listing
}

const CANDIDATES_SQL = `
  SELECT
    u.id AS "userId",
    u.type,
    pr.name, pr.age, pr.occupation, pr.school, pr.bio, pr."photoUrls",
    o."areaLabel", o."budgetMin", o."budgetMax",
    o."moveInFrom"::text AS "moveInFrom",
    o."moveInTo"::text   AS "moveInTo",
    ROUND((ST_Distance(o.location, me.location) / 1000)::numeric, 1)::float AS "distanceKm"
  FROM preferences me
  JOIN users meu      ON meu.id = me."userId"
  JOIN preferences o  ON o."userId" <> me."userId"
  JOIN users u        ON u.id = o."userId"
  JOIN profiles pr    ON pr."userId" = o."userId"
  LEFT JOIN listings l ON l."hostId" = o."userId"
  WHERE me."userId" = $1
    AND u."emailVerified" = true
    AND u.type IS NOT NULL
    -- hosts only see seekers; seekers see hosts and other seekers
    AND (meu.type = 'seeker' OR u.type = 'seeker')
    -- budget ranges overlap
    AND o."budgetMin" <= me."budgetMax" AND o."budgetMax" >= me."budgetMin"
    -- move-in windows overlap
    AND o."moveInFrom" <= me."moveInTo" AND o."moveInTo" >= me."moveInFrom"
    -- inside BOTH people's search radius
    AND ST_DWithin(o.location, me.location, LEAST(me."radiusKm", o."radiusKm") * 1000)
    -- must have taken the quiz
    AND EXISTS (SELECT 1 FROM quiz_answers q WHERE q."userId" = o."userId")
    AND NOT EXISTS (
      SELECT 1 FROM swipes s
      WHERE s."swiperId" = me."userId" AND s."targetId" = o."userId"
    )
    AND NOT EXISTS (
      SELECT 1 FROM blocks b
      WHERE (b."blockerId" = me."userId" AND b."blockedId" = o."userId")
         OR (b."blockerId" = o."userId"  AND b."blockedId" = me."userId")
    )
  ORDER BY "distanceKm"
  ROUND((ST_Distance(o.location, me.location) / 1000)::numeric, 1)::float AS "distanceKm",
  CASE WHEN l."hostId" IS NULL THEN NULL ELSE json_build_object(
      'title', l.title,
      'rent', l.rent,
      'utilitiesIncluded', l."utilitiesIncluded",
      'roomType', l."roomType",
      'privateBathroom', l."privateBathroom",
      'furnished', l.furnished,
      'availableFrom', l."availableFrom",
      'leaseMonths', l."leaseMonths",
      'description', l.description,
      'photoUrls', l."photoUrls"
    ) END AS listing
  LIMIT 200
`;

@Injectable()
export class FeedService {
  constructor(
    private readonly db: DataSource,
    private readonly users: UsersService,
    private readonly preferences: PreferencesService,
    private readonly quiz: QuizService,
  ) {}

  async getFeed(userId: string, limit: number) {
    // 1. Onboarding must be complete
    const me = await this.users.findById(userId);
    if (!me?.type) throw new BadRequestException('Pick host or seeker first');
    await this.preferences.get(userId); // throws 404 if not set
    const myAnswers = await this.quiz.getMine(userId);
    if (!myAnswers.length) throw new BadRequestException('Take the quiz first');

    // 2. Hard filters in SQL
    const candidates: Candidate[] = await this.db.query(CANDIDATES_SQL, [userId]);

    // 3. Everyone's answers in one query
    const answersByUser = await this.quiz.getForUsers(candidates.map((c) => c.userId));

    // 4 + 5. Score, drop dealbreakers, rank, cut to size
    const size = Math.min(Math.max(limit, 1), 50);
    return candidates
      .map((c) => ({ ...c, ...scoreCompatibility(myAnswers, answersByUser.get(c.userId) ?? []) }))
      .filter((c) => !c.dealbreaker && c.score !== null)
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || a.distanceKm - b.distanceKm)
      .slice(0, size)
      .map(({ dealbreaker, ...card }) => card); // don't send the internal flag
  }
}