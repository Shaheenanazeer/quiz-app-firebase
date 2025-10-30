# **App Name**: QuizWhiz

## Core Features:

- User Authentication: Secure user sign-up, login, and profile management with Firebase authentication.
- Quiz Generation: Generate a quiz consisting of 20 random easy-level questions based on AI category. The LLM will act as a tool and determine whether any other concepts from different fields such as art or literature must be included.
- Real-Time Quiz: A 10-minute timer restricts how long a player may take the quiz.
- Scoring System: Calculates scores (+1 for correct, -0.25 for incorrect answers) along with accuracy percentage and rank, displayed on a results screen.
- Real-time Leaderboard: Display a real-time leaderboard that shows scores achieved on each quiz in the AI category. Each user will only see their score for the last completed quiz.
- Quiz History: Tracks and displays users' quiz history, showing past scores and completion dates using Firestore.
- Theme Selection: Enable users to switch between dark and light themes for a comfortable viewing experience.

## Style Guidelines:

- Primary color: Dark green (#2E8B57) evoking knowledge and growth.
- Background color: Light green (#E0F8E6), providing a soft, unobtrusive backdrop.
- Accent color: Blue (#4682B4) is selected for buttons and progress bars to add a technological and calming influence, and contrast to the dark green.
- Body and headline font: 'Inter', a grotesque-style sans-serif for a clean, modern look.
- Use clean, simple icons for categories and navigation to enhance user experience.
- Design a clean, responsive layout with a prominent progress bar and clear sections for questions, options, and feedback.
- Implement smooth transitions and instant feedback (green/red) upon answering questions to enhance engagement.