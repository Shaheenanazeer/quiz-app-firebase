'use server';

/**
 * @fileOverview Generates a quiz consisting of 20 random easy-level questions based on the AI category. The LLM will act as a tool and determine whether any other concepts from different fields such as art or literature must be included.
 *
 * - generateAiQuizQuestions - A function that generates a quiz.
 * - GenerateAiQuizQuestionsInput - The input type for the generateAiQuizQuestions function.
 * - GenerateAiQuizQuestionsOutput - The return type for the generateAiQuizQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAiQuizQuestionsInputSchema = z.object({
  topic: z.string().describe('The topic of the quiz, which is AI.'),
  numQuestions: z.number().describe('The number of questions to generate. This should be 20.'),
  difficulty: z.string().describe('The difficulty level of the questions. Should be easy.'),
});
export type GenerateAiQuizQuestionsInput = z.infer<typeof GenerateAiQuizQuestionsInputSchema>;

const QuizQuestionSchema = z.object({
  question: z.string().describe('The quiz question.'),
  options: z.array(z.string()).describe('The possible answers to the question.'),
  correctAnswer: z.string().describe('The correct answer to the question.'),
});

const GenerateAiQuizQuestionsOutputSchema = z.object({
  questions: z.array(QuizQuestionSchema).describe('The generated quiz questions.'),
});
export type GenerateAiQuizQuestionsOutput = z.infer<typeof GenerateAiQuizQuestionsOutputSchema>;

export async function generateAiQuizQuestions(input: GenerateAiQuizQuestionsInput): Promise<GenerateAiQuizQuestionsOutput> {
  return generateAiQuizQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAiQuizQuestionsPrompt',
  input: {schema: GenerateAiQuizQuestionsInputSchema},
  output: {schema: GenerateAiQuizQuestionsOutputSchema},
  prompt: `You are a quiz generator. Generate a quiz with the following parameters:\n\nTopic: {{{topic}}}\nNumber of Questions: {{{numQuestions}}}\nDifficulty: {{{difficulty}}}\n\nThe output should be a JSON array of quiz questions. Each question should have a question field, an options field (an array of strings), and a correctAnswer field (a string). The correct answer must be one of the options.\n\nHere is an example of the desired output format:\n\n{\n  "questions": [\n    {\n      "question": "What is AI?",\n      "options": ["Artificial Intelligence", "Apple Intelligence", "Awesome Intent", "Absolute Idiocy"],\n      "correctAnswer": "Artificial Intelligence"\n    },\n    {\n      "question": "What is machine learning?",\n      "options": ["A type of AI", "A type of coffee", "A type of car", "A type of tree"],\n      "correctAnswer": "A type of AI"\n    }\n  ]\n}\n\nEnsure that the quiz is based on the topic of AI, has {{{numQuestions}}} questions, and is of {{{difficulty}}} difficulty.\n`,
});

const generateAiQuizQuestionsFlow = ai.defineFlow(
  {
    name: 'generateAiQuizQuestionsFlow',
    inputSchema: GenerateAiQuizQuestionsInputSchema,
    outputSchema: GenerateAiQuizQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
