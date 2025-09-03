export interface Node {
  id: string;
  name: string;
  type: 'company' | 'person' | 'fund' | 'investment_round';
  logoUrl?: string;
  description?: string;
  status?: 'active' | 'exited';
  industry?: string;
  position?: string;
  amount?: number;
  date?: string;
}

export interface Edge {
  source: string;
  target: string;
  type: string;
  amount?: number;
  date?: string;
}

export interface GraphData {
  nodes: Node[];
  edges: Edge[];
}