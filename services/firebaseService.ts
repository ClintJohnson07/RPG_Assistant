import { initializeApp } from 'firebase/app';
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged,
    type User 
} from 'firebase/auth';
import { 
    getFirestore, 
    collection, 
    doc, 
    addDoc, 
    getDocs, 
    deleteDoc, 
    query,
    setDoc,
    writeBatch
} from 'firebase/firestore';
import type { CorpusFile, Campaign, Game } from '../types';

// IMPORTANT: Replace this with your own Firebase project configuration.
// You can find this in your Firebase project settings.
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- Auth Service ---
export const onAuthChange = (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, callback);
};

export const signUp = (email, password) => {
    return createUserWithEmailAndPassword(auth, email, password);
};

export const signIn = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
};

export const logOut = () => {
    return signOut(auth);
};

// --- Game & Corpus Service ---
const getGamesCollection = (userId: string) => collection(db, 'users', userId, 'games');
const getFilesCollection = (userId: string, gameId: string) => collection(db, 'users', userId, 'games', gameId, 'files');

export const addGameToCloud = async (userId: string, gameName: string): Promise<Game> => {
    const docRef = await addDoc(getGamesCollection(userId), { name: gameName });
    return { id: docRef.id, name: gameName, files: [] };
};

export const deleteGameFromCloud = async (userId: string, gameId: string) => {
    const batch = writeBatch(db);
    const filesSnapshot = await getDocs(getFilesCollection(userId, gameId));
    filesSnapshot.docs.forEach(doc => batch.delete(doc.ref));
    const gameDocRef = doc(db, 'users', userId, 'games', gameId);
    batch.delete(gameDocRef);
    await batch.commit();
};

export const addFileToGameInCloud = async (userId: string, gameId: string, file: Omit<CorpusFile, 'id'>): Promise<CorpusFile> => {
    const docRef = await addDoc(getFilesCollection(userId, gameId), file);
    return { ...file, id: docRef.id };
};

export const deleteFileFromGameInCloud = async (userId: string, gameId: string, fileId: string) => {
    const docRef = doc(db, 'users', userId, 'games', gameId, 'files', fileId);
    return deleteDoc(docRef);
};

export const getAllGamesFromCloud = async (userId: string): Promise<Game[]> => {
    const gamesSnapshot = await getDocs(getGamesCollection(userId));
    const games: Game[] = [];
    for (const gameDoc of gamesSnapshot.docs) {
        const gameData = gameDoc.data();
        const filesSnapshot = await getDocs(getFilesCollection(userId, gameDoc.id));
        const files = filesSnapshot.docs.map(fileDoc => ({ ...fileDoc.data(), id: fileDoc.id })) as CorpusFile[];
        games.push({ id: gameDoc.id, name: gameData.name, files });
    }
    return games;
};


// --- Campaign Service ---
const getCampaignsCollection = (userId: string) => collection(db, 'users', userId, 'campaigns');

export const saveCampaignToCloud = async (userId: string, campaign: Campaign): Promise<Campaign> => {
    const docRef = doc(getCampaignsCollection(userId), campaign.id);
    await setDoc(docRef, campaign, { merge: true });
    return campaign;
};

export const getAllCampaignsFromCloud = async (userId: string): Promise<Campaign[]> => {
    const q = query(getCampaignsCollection(userId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Campaign[];
};

export const deleteCampaignFromCloud = async (userId: string, campaignId: string) => {
    const docRef = doc(db, 'users', userId, 'campaigns', campaignId);
    return deleteDoc(docRef);
};