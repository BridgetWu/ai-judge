export interface IJudge {
    id: string; // Firestore document ID
    judgeName: string;
    customPrompt: string;
    modelName: string;
    activation: boolean;
    createdAt: number;
}