import { useEffect, useState, type ChangeEvent } from "react";
import "./App.css";
import type { IJudge } from "./Interfaces";
import TodoTask from "./TodoTask";
import AISection from "./AISection";
import type { Judge } from "./types";

// Import Firebase
import { db } from "./firebase-config.ts";
import { onSnapshot } from "firebase/firestore";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

function App() {
  const [judge, setJudge] = useState<string>("");
  const [customPrompt, setCustomPrompt] = useState<string>(""); // new functionality
  const [modelName, setModelName] = useState<string>("gemini-2.0-flash");
  const [activation, setActivation] = useState<boolean>(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null); // maybe eliminate this?
  const [idSelected, setIdSelected] = useState<string | null>();

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    if (name === "judgeName") {
      setJudge(value);
    }
    if (name === "customPrompt") {
      setCustomPrompt(value);
    }

    if (name === "modelName") {
      setModelName(value);
    }

    if (name === "activation") {
      setActivation(true);
    }
  };

  // Reads data from backend database
  const [judges, setJudges] = useState<IJudge[]>([]);
  const judgesCollectionRef = collection(db, "judges");

  useEffect(() => {
    const unsubscribe = onSnapshot(judgesCollectionRef, (snapshot) => {
      setJudges(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<IJudge, "id">),
        }))
      );
    });

    return () => unsubscribe(); // cleanup
  }, []);

  const addJudge = async (): Promise<void> => {
    const newJudgeData = {
      judgeName: judge,
      customPrompt: customPrompt,
      modelName: modelName,
      activation: activation,
      createdAt: Date.now(),
    };

    if (editingIndex !== null) {
      if (idSelected) {
        const judgeDoc = doc(db, "judges", idSelected);
        await updateDoc(judgeDoc, newJudgeData);
      }
      setEditingIndex(null); // stop editing mode
      setIdSelected(null);
    } else {
      // Add new judge
      const docRef = await addDoc(judgesCollectionRef, newJudgeData);
      /*
      const newJudge: IJudge = {
        id: docRef.id,
        ...newJudgeData,
      };
      setJudges([...judges, newJudge]);
      */
    }

    reset();
  };

  const deleteJudge = async (id: string): Promise<void> => {
    const judgeDoc = doc(db, "judges", id);
    await deleteDoc(judgeDoc);
  };

  const editJudge = async (id: string, index: number): Promise<void> => {
    const judgeToEdit = judges[index];

    const judgeToEditFire = judges.find((j) => j.id === id);
    if (!judgeToEditFire) return;

    setJudge(judgeToEdit.judgeName);
    setCustomPrompt(judgeToEdit.customPrompt);
    setModelName(judgeToEdit.modelName);
    setActivation(judgeToEdit.activation);
    setEditingIndex(index);

    setIdSelected(id);
  };

  const reset = () => {
    setJudge("");
    setCustomPrompt("");
    setModelName("");
  };

  return (
    <div className="text-center">
      <div>
        <h1 className="text-5xl font-bold mt-8 mb-8 text-gray-600">AI Judge</h1>
        <h2 className="text-2xl font-bold mt-8 mb-8">Add your judge</h2>
        <div className="">
          <div className="mb-8">
            <input
              className="border-2 border-solid mx-4 rounded-sm px-3"
              type="text"
              placeholder="Name of judge..."
              name="judgeName"
              value={judge}
              onChange={handleChange}
            ></input>

            <select
              className="border-2 border-solid mx-4 rounded-sm px-3"
              id="modelName"
              name="modelName"
              value={modelName}
              onChange={handleChange}
            >
              <option></option>
              <option>gemini-2.0-flash</option>
              <option>gemini-2.5-flash</option>
            </select>

            <input
              className="border-2 border-solid mx-4 rounded-sm px-3"
              type="text"
              placeholder="Custom prompt..."
              name="customPrompt"
              value={customPrompt}
              onChange={handleChange}
            ></input>

            <span className="border-2 border-solid mx-4 rounded-sm px-3">
              <span className="mr-3">Activate</span>
              <input
                type="checkbox"
                placeholder="Activated? (Y/N)"
                name="activation"
                onChange={handleChange}
              ></input>
            </span>
          </div>
        </div>

        <div className="flex justify-center">
          <button
            className="text-center rounded-full bg-orange-400 hover:bg-orange-200 max-w-[400px] text-white font-semibold p-2 px-5"
            onClick={addJudge}
          >
            {editingIndex !== null ? "Update AI Judge" : "Add AI Judge"}
          </button>
        </div>
      </div>

      <div className="">
        <h2 className="text-2xl font-bold mt-8 mb-8">Judges list</h2>
        {judges.map((judge: IJudge, key: number) => {
          return (
            <TodoTask
              key={key}
              judge={judge}
              deleteJudge={() => {
                deleteJudge(judge.id);
              }}
              editJudge={() => editJudge(judge.id, key)}
            />
          );
        })}
      </div>

      <AISection judges={judges} />
    </div>
  );
}

export default App;
