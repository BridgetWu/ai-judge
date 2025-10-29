export interface QuestionData {
  id: string;
  questionType: string;
  questionText: string;
}

export interface Question {
  rev: number;
  data: QuestionData;
}

export interface Submission {
  id: string;
  queueId: string;
  labelingTaskId?: string;
  createdAt: number;
  questions: Question[];
  answers: Record<string, any>;
}

export type Verdict = "pass" | "fail" | "inconclusive";

export type Judge = {
  id: string;
  judgeName: string;
  customPrompt: string;
  modelName: string;
  activation: boolean;
  createdAt: number;
};

export type Evaluation = {
  id: string;
  submissionId: string;
  questionId: string;
  judgeId: string;
  verdict: Verdict;
  reasoning: string;
  createdAt: number;
};