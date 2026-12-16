// Types for the vendored ink board (the parts the walk uses).
export interface BoardOptions {
  id: string;
  toolbar?: boolean;
  input?: 'auto' | 'finger' | 'pencil';
  storage?: boolean;
  pageWidth?: number;
  theme?: 'auto' | 'light' | 'dark';
  paper?: string;
  label?: string;
  transparent?: boolean;
  fixed?: boolean;
}
export interface Board {
  ready: Promise<void>;
  id: string;
  element: HTMLElement;
  on(type: 'ready' | 'change' | 'tool' | 'pencil', fn: (e: any) => void): () => void;
  setTool(t: 'pen' | 'eraser'): void;
  undo(): boolean;
  redo(): boolean;
  refresh(): void;
  flush(): Promise<void>;
  destroy(): Promise<void>;
  readonly isEmpty: boolean;
  importJSON(data: unknown): Promise<number>;
}
export function createBoard(el: HTMLElement, options: BoardOptions): Board;
export function deleteBoard(id: string): Promise<void>;
export function listBoards(): Promise<string[]>;
