import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsEnum, IsIn, IsInt, Max, Min, ValidateNested } from 'class-validator';
import { Importance } from '../quiz-answer.entity';
import { QUESTION_IDS } from '../quiz-questions';

export class QuizAnswerDto {
  @IsIn(QUESTION_IDS, { message: 'Unknown questionId' })
  questionId!: string;

  @IsInt() @Min(1) @Max(5)
  answer!: number;

  @IsEnum(Importance)
  importance!: Importance;
}

export class SubmitQuizDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true }) // validate every item in the array...
  @Type(() => QuizAnswerDto)      // ...as a QuizAnswerDto
  answers!: QuizAnswerDto[];
}