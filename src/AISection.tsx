import { useState } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Submission, Judge } from "./types";

import type { IJudge } from "./Interfaces.ts";

export default function AISection({ judges }: { judges: IJudge[] }) {
  // Upload JSON section
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);

        // Validate basic structure
        if (!Array.isArray(parsed)) {
          throw new Error("JSON must be an array of submissions.");
        }

        const valid = parsed.every(
          (item) =>
            item.id &&
            item.queueId &&
            Array.isArray(item.questions) &&
            typeof item.answers === "object"
        );

        if (!valid) {
          throw new Error("Invalid structure detected in file.");
        }

        setSubmissions(parsed);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to parse JSON file."
        );
      }
    };

    reader.readAsText(file);
  };

  // AI Agent Section
  // Values that need storing
  const [answerList, setAnswerList] = useState<(string | undefined)[]>([]); // contains AI generated answers
  const [answersMap, setAnswersMap] = useState<{
    [questionId: string]: string;
  }>({});

  // Contains questions
  const questionsList = submissions.flatMap((sub) =>
    sub.questions.map((q) => q.data.questionText)
  );
  // Contains user prompts
  const userPrompts = submissions.flatMap((sub) =>
    sub.questions.map((q) => answersMap[q.data.id] || "")
  );

  const [judgesSelected, setJudgesSelected] = useState<(IJudge | undefined)[]>(
    []
  ); // Contains judges that the user selected

  const [verdictList, setVerdictList] = useState<string[]>([]);
  const [passRate, setPassRate] = useState<number>(0);

  const genAI = new GoogleGenerativeAI(import.meta.env.VITE_API_KEY);

  // Function that calls the AI API for each question
  async function callAIAPI(
    question: string,
    userPrompt: string,
    judgeSelected: IJudge | undefined
  ) {
    const combinedPrompt =
      "Include a verdict (pass/fail/inconclusive) for the following question & user answer pairs plus a short reasoning text. If the answer is blank, then the verdict is inconclusive. (Please don't use any styling for text)" +
      judgeSelected?.customPrompt +
      "\nQuestion: " +
      question +
      "\nAnswer: " +
      userPrompt;
    console.log(combinedPrompt);
    console.log(userPrompt);
    console.log(judgeSelected?.judgeName);

    try {
      if (judgeSelected !== undefined) {
        const model1 = genAI.getGenerativeModel({
          model: judgeSelected.modelName || "gemini-2.0-flash",
        });

        console.log("Successfully called " + judgeSelected.judgeName);
        const result = await model1.generateContent(combinedPrompt);
        const response = result.response.text();
        return response;
      }
    } catch (err) {
      console.log("Error calling Gemini: " + err);
    }
  }

  // Function that processes all the question + answer pairs
  async function processAnswers(questions: string[], userPrompts: string[]) {
    if (questions.length !== userPrompts.length) {
      console.error("Question and answer arrays must have the same length");
      return;
    }
    try {
      const responses = await Promise.all(
        questions.map((question, i) =>
          callAIAPI(question, userPrompts[i], judgesSelected[i])
        )
      );

      setAnswerList(responses);
      // Set verdict list
      const newVerdictList = responses.map((resp) => {
        if (!resp) return "Inconclusive";
        if (resp.includes("Pass") || resp.includes("pass")) return "Pass";
        if (resp.includes("Fail") || resp.includes("fail")) return "Fail";
        return "Inconclusive";
      });

      setVerdictList(newVerdictList);

      // Calculate pass rate
      var count = 0;
      for (let i = 0; i < newVerdictList.length; i++) {
        if (newVerdictList[i] == "Pass") {
          count++;
        }
      }
      console.log(count);
      setPassRate((count / newVerdictList.length) * 100);
    } catch (err) {
      console.log("Error processing question and answer arrays: " + err);
    }
  }

  return (
    // Upload JSON
    <div>
      <div>
        <h2 className="text-2xl font-bold mt-8 mb-8">Upload JSON File</h2>
        <span className="bg-gray-200 px-4 border-2 border-solid rounded-sm">
          <input type="file" accept=".json" onChange={handleFileUpload} />
        </span>

        {error && <p>{error}</p>}

        {submissions.length > 0 && (
          <div className="mt-4">
            <span className="font-medium"> Successfully parsed: </span>
            <span>{questionsList.length} question(s)!</span>
          </div>
        )}

        <h2 className="text-2xl font-bold mt-8 mb-8">Questions</h2>
        {submissions.map((submission) => (
          <div key={submission.id}>
            {submission.questions.map((q) => (
              <div>
                <span className="font-bold">
                  Question {submission.id.slice(-1) + ": "}
                </span>
                <span>{q.data.questionText}</span>

                <p>Pick a judge</p>
                <select
                  className="border-2 border-solid mx-4 rounded-sm px-3"
                  name="judgeSelect"
                  onChange={(e) => {
                    const selectedJudgeId = e.target.value;
                    const selectedJudge = judges.find(
                      (j) => j.id === selectedJudgeId
                    );
                    setJudgesSelected((prev) => [...prev, selectedJudge]); // e.target.value is string
                  }}
                >
                  <option></option>
                  {judges.map((judge) => (
                    <option key={judge.id} value={judge.id}>
                      {judge.judgeName}
                    </option>
                  ))}
                </select>

                <p>
                  <strong>Answer:</strong>{" "}
                </p>
                <textarea
                  className="bg-gray-200"
                  onChange={(e) =>
                    setAnswersMap((prev) => ({
                      ...prev,
                      [q.data.id]: e.target.value,
                    }))
                  }
                  placeholder="Type your response here.."
                  cols={50}
                  rows={6}
                />
              </div>
            ))}
          </div>
        ))}
        <button
          className="text-center rounded-full bg-orange-400 hover:bg-orange-200 max-w-[400px] text-white font-semibold p-2 px-5"
          onClick={() => processAnswers(questionsList, userPrompts)}
        >
          Get response
        </button>
      </div>

      <h2 className="text-2xl font-bold mt-8 mb-8">AI Evaluations </h2>
      <div className="text-1xl font-bold mt-8 mb-8">
        <p>
          {passRate} % pass of {verdictList.length} evaluations
        </p>
      </div>
      <div className="flex justify-center mb-20">
        <table className="bg-gray-100 w-[800px] border-1 border-solid">
          <thead>
            <tr>
              <th className="border-1 border-solid">Question ID</th>
              <th className="border-1 border-solid">Question</th>
              <th className="border-1 border-solid">Submission</th>
              <th className="border-1 border-solid">Verdict</th>
              <th className="border-1 border-solid">Reasoning</th>
              <th className="border-1 border-solid">Judge</th>
            </tr>
          </thead>

          <tbody className="border-1 border-solid">
            {answerList.map((resp, id) => (
              <tr className="border-1 border-solid">
                <td className="border-1 border-solid">{id + 1}</td>
                <td className="border-1 border-solid p-5">
                  {questionsList[id]}
                </td>
                <td className="border-1 border-solid p-10">
                  {userPrompts[id]}
                </td>
                <td className="border-1 border-solid p-5">{verdictList[id]}</td>
                <td className="border-1 border-solid p-5 text-left">{resp}</td>
                <td className="border-1 border-solid p-5">
                  {judgesSelected[id]?.judgeName}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
