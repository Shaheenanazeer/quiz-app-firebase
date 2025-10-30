import { collection, addDoc, query, where, getDocs, orderBy, limit, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './client';
import type { QuizResult } from '@/lib/types';

export const saveQuizResult = async (result: QuizResult) => {
  try {
    // Add to user's personal history
    const historyRef = collection(db, 'users', result.userId, 'quizHistory');
    const docRef = await addDoc(historyRef, {
      ...result,
      completedAt: serverTimestamp(),
    });

    // Update the leaderboard collection
    const leaderboardRef = doc(db, 'leaderboard', result.userId);
    await setDoc(leaderboardRef, {
        score: result.score,
        userName: result.userName,
        completedAt: serverTimestamp(),
        userId: result.userId,
    }, { merge: true });

    return docRef.id;
  } catch (error) {
    console.error("Error saving quiz result: ", error);
    throw new Error("Could not save quiz result.");
  }
};

export const getQuizHistory = async (userId: string): Promise<QuizResult[]> => {
  try {
    const historyRef = collection(db, 'users', userId, 'quizHistory');
    const q = query(historyRef, orderBy('completedAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        completedAt: data.completedAt.toDate(),
      } as QuizResult
    });
  } catch (error) {
    console.error("Error fetching quiz history: ", error);
    return [];
  }
};

export const getLeaderboard = async (): Promise<Omit<QuizResult, 'accuracy' | 'timeTaken' | 'totalQuestions' | 'correctAnswers'>[]> => {
    try {
        const q = query(collection(db, "leaderboard"), orderBy("score", "desc"), limit(100));
        const querySnapshot = await getDocs(q);
        const leaderboard: Omit<QuizResult, 'accuracy' | 'timeTaken' | 'totalQuestions' | 'correctAnswers'>[] = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            leaderboard.push({
                id: doc.id,
                userId: data.userId,
                userName: data.userName,
                score: data.score,
                completedAt: data.completedAt.toDate(),
            });
        });
        return leaderboard;
    } catch (error) {
        console.error("Error fetching leaderboard: ", error);
        return [];
    }
};

export const getQuizResult = async (userId: string, resultId: string): Promise<QuizResult | null> => {
    try {
        const docRef = doc(db, 'users', userId, 'quizHistory', resultId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            return {
                ...data,
                id: docSnap.id,
                completedAt: data.completedAt.toDate(),
            } as QuizResult;
        } else {
            return null;
        }
    } catch (error) {
        console.error("Error fetching quiz result:", error);
        return null;
    }
}
