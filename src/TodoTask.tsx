import React from "react";
import type { IJudge } from "./Interfaces";

interface Props {
  judge: IJudge;
  deleteJudge(customPrompt: string): void; // pass function as prop
  editJudge: () => void;
}

const TodoTask = ({ judge, deleteJudge, editJudge }: Props) => {
  return (
    <div className="flex justify-center">
      <div className="bg-gray-200 rounded-lg w-[600px] text-left p-2 px-5 mb-8">
        <div>
          <span className="text-left font-semibold text-xl">
            {judge.judgeName}
          </span>
          <p className="text-left text-sm">{judge.customPrompt}</p>{" "}
          <p className="text-left text-sm mb-4"> {judge.modelName} </p>
          <button
            className="bg-gray-400 hover:bg-gray-300 px-4 rounded-sm mr-4 text-white font-bold"
            onClick={editJudge}
          >
            Edit
          </button>
          <button
            className="bg-gray-400 hover:bg-gray-300 px-4 rounded-sm text-white font-bold"
            onClick={() => {
              deleteJudge(judge.customPrompt);
            }}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default TodoTask;
