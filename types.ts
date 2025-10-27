import type { User } from 'firebase/auth';

export type Role = 'user' | 'model' | 'system';

export interface Message {
  role: Role;
  content: string;
}

export interface NPC {
  id: string;
  name: string;
  description: string;
}

export interface Location {
  id: string;
  name: string;
  description: string;
}

export interface PlotHook {
  id: string;
  title: string;
  description: string;
}

export interface Campaign {
  id: string;
  name: string;
  system: string;
  npcs: NPC[];
  locations: Location[];
  plotHooks: PlotHook[];
}

// Represents a single uploaded PDF file.
export interface CorpusFile {
  id: string;
  name: string;
  text: string;
}

// Represents a game system that contains multiple rulebooks.
export interface Game {
    id: string;
    name: string;
    files: CorpusFile[];
}


export type View = 'rules' | 'adventure' | 'campaign' | 'corpus';