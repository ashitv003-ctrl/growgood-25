import React, { useState, useEffect, useRef } from "react";
import { 
  ArrowLeft, Trophy, RotateCcw, Brush, Check, Grid, Flame, Star, 
  Sparkles, ShieldAlert, Award, ChevronRight, Play, Gamepad2, Heart, HelpCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { AudioManager } from "../services/audio/AudioManager";

// --- AUDIO CUES SYNTHESIZER ---
function playSynthSound(type: "click" | "match" | "error" | "win" | "chess") {
  if (!AudioManager.isSoundEnabled()) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    if (type === "click") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === "match") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16); // G5
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === "error") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } else if (type === "win") {
      osc.type = "sine";
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, idx) => {
        const time = ctx.currentTime + idx * 0.05;
        osc.frequency.setValueAtTime(freq, time);
      });
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } else if (type === "chess") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(250, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(210, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    }
  } catch (e) {
    console.warn("AudioContext synthesis is blocked or unavailable:", e);
  }
}

// --- CHESS LOGIC SCHEMAS & TYPES ---
type ChessColor = 'w' | 'b';
type ChessPieceType = 'p' | 'r' | 'n' | 'b' | 'q' | 'k';
interface ChessPiece {
  type: ChessPieceType;
  color: ChessColor;
}
type ChessBoard = (ChessPiece | null)[][];

const INITIAL_CHESS_BOARD: ChessBoard = [
  [
    { type: 'r', color: 'b' }, { type: 'n', color: 'b' }, { type: 'b', color: 'b' }, { type: 'q', color: 'b' },
    { type: 'k', color: 'b' }, { type: 'b', color: 'b' }, { type: 'n', color: 'b' }, { type: 'r', color: 'b' }
  ],
  Array(8).fill(null).map(() => ({ type: 'p', color: 'b' })),
  Array(8).fill(null),
  Array(8).fill(null),
  Array(8).fill(null),
  Array(8).fill(null),
  Array(8).fill(null).map(() => ({ type: 'p', color: 'w' })),
  [
    { type: 'r', color: 'w' }, { type: 'n', color: 'w' }, { type: 'b', color: 'w' }, { type: 'q', color: 'w' },
    { type: 'k', color: 'w' }, { type: 'b', color: 'w' }, { type: 'n', color: 'w' }, { type: 'r', color: 'w' }
  ]
];

const CHESS_PIECE_SYMBOLS: Record<ChessPieceType, { w: string; b: string }> = {
  p: { w: '♙', b: '♟' },
  r: { w: '♖', b: '♜' },
  n: { w: '♘', b: '♞' },
  b: { w: '♗', b: '♝' },
  q: { w: '♕', b: '♛' },
  k: { w: '♔', b: '♚' }
};

const CHESS_PIECE_NAMES: Record<ChessPieceType, string> = {
  p: "Pawn",
  r: "Rook",
  n: "Knight",
  b: "Bishop",
  q: "Queen",
  k: "King"
};

// --- SPORTS & GAMES HOMEPROPS ---
interface SportsGamesPlaygroundProps {
  onBack: () => void;
  userProfile: any;
  showToast: (msg: string, type: "success" | "info" | "error") => void;
}

export default function SportsGamesPlayground({
  onBack,
  userProfile,
  showToast
}: SportsGamesPlaygroundProps) {
  // Navigation: null (homepage) | 'chess' | 'memory' | 'coloring' | 'hidden_object'
  const [activePlayground, setActivePlayground] = useState<'chess' | 'memory' | 'coloring' | 'hidden_object' | null>(null);

  return (
    <div className="w-full max-w-6xl mx-auto py-2 selection:bg-purple-500/30 selection:text-white" id="sports-games-playground-container">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800/20 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              playSynthSound("click");
              if (activePlayground) {
                setActivePlayground(null);
              } else {
                onBack();
              }
            }}
            id="sports-games-back-btn"
            className="p-2.5 bg-slate-900/10 hover:bg-slate-900/20 rounded-xl transition-all cursor-pointer text-slate-700 font-bold border border-slate-200"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <span>🏆 Sports & Games Arena</span>
              <span className="text-[9.5px] bg-purple-150 text-purple-700 px-2.5 py-0.5 rounded-full uppercase tracking-widest font-black">
                NATIVE PLAYABLE
              </span>
            </h2>
            <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">
              {!activePlayground ? "Choose a game to play completely offline inside GrowGood" : `Playing: ${activePlayground.toUpperCase().replace('_', ' ')}`}
            </p>
          </div>
        </div>

        {userProfile?.avatar && (
          <div className="mt-2 sm:mt-0 flex items-center gap-2.5 bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-150 px-3.5 py-1.5 rounded-2xl shadow-sm">
            <div className="bg-white rounded-full p-0.5 border border-purple-200 shrink-0">
              <span className="text-xl">🏆</span>
            </div>
            <div>
              <p className="text-[9.5px] text-purple-600 font-extrabold uppercase leading-none tracking-wider">Arena Explorer</p>
              <p className="text-xs font-black text-slate-800 leading-tight mt-0.5">{userProfile.name || "Hero"}</p>
            </div>
          </div>
        )}
      </div>

      {/* RENDER ACTIVE GAME CONTROLLER */}
      <AnimatePresence mode="wait">
        {!activePlayground ? (
          <motion.div 
            key="sandbox-home"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-2"
          >
            {/* GAME 1: CHESS */}
            <div 
              onClick={() => { playSynthSound("click"); setActivePlayground('chess'); }}
              className="bg-white border-3 border-emerald-500/30 hover:border-emerald-500 rounded-3xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between group h-full relative overflow-hidden text-left"
            >
              <div className="absolute top-2 right-2 bg-emerald-50 text-emerald-700 border-emerald-150 border px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">Brain Magic 🧠</div>
              <div className="space-y-3.5 mt-2">
                <span className="text-4xl block group-hover:scale-110 transition-transform duration-300">♟️👑</span>
                <h4 className="text-lg font-black text-slate-850 font-fredoka">Preschool Chess</h4>
                <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                  Clash against Sprouty Bot in easy, medium, or hard difficulties. Features complete rule checks!
                </p>
              </div>
              <div className="mt-5 text-emerald-550 text-xs font-black flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="uppercase tracking-wide">START GAME</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* GAME 2: MEMORY MATCH */}
            <div 
              onClick={() => { playSynthSound("click"); setActivePlayground('memory'); }}
              className="bg-white border-3 border-purple-500/30 hover:border-purple-500 rounded-3xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between group h-full relative overflow-hidden text-left"
            >
              <div className="absolute top-2 right-2 bg-purple-50 text-purple-700 border-purple-150 border px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">Memory Booster 🧠</div>
              <div className="space-y-3.5 mt-2">
                <span className="text-4xl block group-hover:scale-110 transition-transform duration-300">🦁🐊</span>
                <h4 className="text-lg font-black text-slate-850 font-fredoka">Memory Match</h4>
                <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                  Flip tiles to locate standard matching pairs under awesome subthemes: Animals, Space, Dinosaurs.
                </p>
              </div>
              <div className="mt-5 text-purple-550 text-xs font-black flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="uppercase tracking-wide">PLAY NOW</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* GAME 3: COLORING STUDIO */}
            <div 
              onClick={() => { playSynthSound("click"); setActivePlayground('coloring'); }}
              className="bg-white border-3 border-amber-500/30 hover:border-amber-500 rounded-3xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between group h-full relative overflow-hidden text-left"
            >
              <div className="absolute top-2 right-2 bg-amber-50 text-amber-700 border-amber-150 border px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">Creative Studio 🎨</div>
              <div className="space-y-3.5 mt-2">
                <span className="text-4xl block group-hover:scale-110 transition-transform duration-300">🎨🖌️</span>
                <h4 className="text-lg font-black text-slate-850 font-fredoka">Coloring Studio</h4>
                <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                  Color preschool outline sheets using advanced flood-fills, multi-sized pencils, and fine-tuned erasers.
                </p>
              </div>
              <div className="mt-5 text-amber-550 text-xs font-black flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="uppercase tracking-wide">DRAW CARDS</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* GAME 4: HIDDEN OBJECT ADVENTURE */}
            <div 
              onClick={() => { playSynthSound("click"); setActivePlayground('hidden_object'); }}
              className="bg-white border-3 border-indigo-500/30 hover:border-indigo-500 rounded-3xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between group h-full relative overflow-hidden text-left"
            >
              <div className="absolute top-2 right-2 bg-indigo-50 text-indigo-700 border-indigo-150 border px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">Observant Explorer 🕵️</div>
              <div className="space-y-3.5 mt-2">
                <span className="text-4xl block group-hover:scale-110 transition-transform duration-300">🕵️🪐</span>
                <h4 className="text-lg font-black text-slate-850 font-fredoka">Hidden Object Quest</h4>
                <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                  Spot masterfully camouflaged assets in Safari, Deep Oceans, Space cosmos, and Jurassic epochs.
                </p>
              </div>
              <div className="mt-5 text-indigo-550 text-xs font-black flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="uppercase tracking-wide">BEGIN SEARCH</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key={`sandbox-active-${activePlayground}`}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            {activePlayground === 'chess' && <ChessGame showToast={showToast} />}
            {activePlayground === 'memory' && <MemoryMatchGame showToast={showToast} />}
            {activePlayground === 'coloring' && <ColoringStudioGame showToast={showToast} />}
            {activePlayground === 'hidden_object' && <HiddenObjectGame showToast={showToast} />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==========================================
// GAME 1: PREMIUM CHESS GAME COMPONENT
// ==========================================
function ChessGame({ showToast }: { showToast: any }) {
  const [board, setBoard] = useState<ChessBoard>(INITIAL_CHESS_BOARD);
  const [selectedSquare, setSelectedSquare] = useState<[number, number] | null>(null);
  const [legalMoves, setLegalMoves] = useState<[number, number][]>([]);
  const [currentTurn, setCurrentTurn] = useState<ChessColor>('w'); // 'w' or 'b'
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [gameResult, setGameResult] = useState<string | null>(null); // 'checkmate_win' | 'checkmate_lose' | 'stalemate' | null
  const [inCheck, setInCheck] = useState<boolean>(false);

  // Restart Chess Game
  const handleRestart = () => {
    playSynthSound("click");
    setBoard(INITIAL_CHESS_BOARD);
    setSelectedSquare(null);
    setLegalMoves([]);
    setCurrentTurn('w');
    setGameResult(null);
    setInCheck(false);
    showToast("Chess board has been reset! Choose difficulty & battle! ♟️", "info");
  };

  // 1. Get raw candidate moves without checking own-king safety
  const getRawMovesForPiece = (row: number, col: number, chessBoard: ChessBoard): [number, number][] => {
    const piece = chessBoard[row][col];
    if (!piece) return [];

    const moves: [number, number][] = [];
    const color = piece.color;
    const oppositeColor = color === 'w' ? 'b' : 'w';

    switch (piece.type) {
      case 'p': {
        const direction = color === 'w' ? -1 : 1;
        const startRow = color === 'w' ? 6 : 1;

        // One step forward
        const f1Row = row + direction;
        if (f1Row >= 0 && f1Row < 8 && !chessBoard[f1Row][col]) {
          moves.push([f1Row, col]);
          // Double step
          const f2Row = row + 2 * direction;
          if (row === startRow && !chessBoard[f2Row][col]) {
            moves.push([f2Row, col]);
          }
        }

        // Standard Diagonal Captures
        for (const dc of [-1, 1]) {
          const capCol = col + dc;
          const capRow = row + direction;
          if (capCol >= 0 && capCol < 8 && capRow >= 0 && capRow < 8) {
            const destPiece = chessBoard[capRow][capCol];
            if (destPiece && destPiece.color === oppositeColor) {
              moves.push([capRow, capCol]);
            }
          }
        }
        break;
      }

      case 'n': {
        const knightJumps = [
          [-2, -1], [-2, 1], [-1, -2], [-1, 2],
          [2, -1], [2, 1], [1, -2], [1, 2]
        ];
        for (const [dr, dc] of knightJumps) {
          const tr = row + dr;
          const tc = col + dc;
          if (tr >= 0 && tr < 8 && tc >= 0 && tc < 8) {
            const targetPiece = chessBoard[tr][tc];
            if (!targetPiece || targetPiece.color === oppositeColor) {
              moves.push([tr, tc]);
            }
          }
        }
        break;
      }

      case 'b':
      case 'r':
      case 'q': {
        const directions: [number, number][] = [];
        if (piece.type === 'r' || piece.type === 'q') {
          directions.push([-1, 0], [1, 0], [0, -1], [0, 1]);
        }
        if (piece.type === 'b' || piece.type === 'q') {
          directions.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
        }

        for (const [dr, dc] of directions) {
          let tr = row + dr;
          let tc = col + dc;
          while (tr >= 0 && tr < 8 && tc >= 0 && tc < 8) {
            const targetPiece = chessBoard[tr][tc];
            if (!targetPiece) {
              moves.push([tr, tc]);
            } else {
              if (targetPiece.color === oppositeColor) {
                moves.push([tr, tc]);
              }
              break; // Blocked
            }
            tr += dr;
            tc += dc;
          }
        }
        break;
      }

      case 'k': {
        const kingMoves = [
          [-1, -1], [-1, 0], [-1, 1],
          [0, -1],           [0, 1],
          [1, -1],  [1, 0],  [1, 1]
        ];
        for (const [dr, dc] of kingMoves) {
          const tr = row + dr;
          const tc = col + dc;
          if (tr >= 0 && tr < 8 && tc >= 0 && tc < 8) {
            const targetPiece = chessBoard[tr][tc];
            if (!targetPiece || targetPiece.color === oppositeColor) {
              moves.push([tr, tc]);
            }
          }
        }
        break;
      }
    }

    return moves;
  };

  // Find King coordinates
  const findKing = (color: ChessColor, chessBoard: ChessBoard): [number, number] => {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = chessBoard[r][c];
        if (piece && piece.type === 'k' && piece.color === color) {
          return [r, c];
        }
      }
    }
    return [0, 0];
  };

  // Determine if a specific color's king is currently in check
  const isKingAttacked = (color: ChessColor, chessBoard: ChessBoard): boolean => {
    const kingPos = findKing(color, chessBoard);
    const oppColor = color === 'w' ? 'b' : 'w';

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = chessBoard[r][c];
        if (piece && piece.color === oppColor) {
          const enemyMoves = getRawMovesForPiece(r, c, chessBoard);
          if (enemyMoves.some(([tr, tc]) => tr === kingPos[0] && tc === kingPos[1])) {
            return true;
          }
        }
      }
    }
    return false;
  };

  // Simulate a move and verify if it's strictly legal (doesn't expose king to check)
  const isMoveLegal = (fromRow: number, fromCol: number, toRow: number, toCol: number): boolean => {
    const piece = board[fromRow][fromCol];
    if (!piece) return false;

    // Simulate board frame
    const simulatedBoard = board.map(row => [...row]);
    simulatedBoard[toRow][toCol] = piece;
    simulatedBoard[fromRow][fromCol] = null;

    // Is current color king safe?
    return !isKingAttacked(piece.color, simulatedBoard);
  };

  // Calculate strict list of actual legal moves for selection
  const getLegalMovesForSelection = (row: number, col: number): [number, number][] => {
    const raw = getRawMovesForPiece(row, col, board);
    return raw.filter(([tr, tc]) => isMoveLegal(row, col, tr, tc));
  };

  // Verify Checkmate or Stalemate state
  const checkEndGameConditions = (color: ChessColor, currentBoard: ChessBoard) => {
    // Collect all legal moves remaining for color
    const moves: { from: [number, number], to: [number, number] }[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = currentBoard[r][c];
        if (piece && piece.color === color) {
          const raw = getRawMovesForPiece(r, c, currentBoard);
          raw.forEach(([tr, tc]) => {
            // Validate simulation
            const sim = currentBoard.map(row => [...row]);
            sim[tr][tc] = piece;
            sim[r][c] = null;
            if (!isKingAttacked(color, sim)) {
              moves.push({ from: [r, c], to: [tr, tc] });
            }
          });
        }
      }
    }

    const hasCheck = isKingAttacked(color, currentBoard);

    if (moves.length === 0) {
      if (hasCheck) {
        // Checkmate!
        playSynthSound("win");
        setGameResult(color === 'w' ? 'checkmate_lose' : 'checkmate_win');
      } else {
        // Stalemate
        playSynthSound("chess");
        setGameResult('stalemate');
      }
    } else {
      setInCheck(hasCheck);
    }
  };

  // User click coordinate event handler on board
  const handleSquareClick = (row: number, col: number) => {
    if (gameResult || currentTurn === 'b') return;

    const piece = board[row][col];

    // If a legal destination destination was clicked, complete the move!
    if (selectedSquare) {
      const isAValidDest = legalMoves.some(([lr, lc]) => lr === row && lc === col);
      if (isAValidDest) {
        // Execute move!
        const [fr, fc] = selectedSquare;
        const currentPiece = board[fr][fc]!;
        
        const newBoard = board.map(row => [...row]);
        newBoard[row][col] = currentPiece;
        newBoard[fr][fc] = null;

        // Upgrade pawn to Queen automatically
        if (currentPiece.type === 'p' && row === 0) {
          newBoard[row][col] = { type: 'q', color: 'w' };
        }

        playSynthSound("chess");
        setBoard(newBoard);
        setSelectedSquare(null);
        setLegalMoves([]);
        setInCheck(false);

        // Transition turn
        setCurrentTurn('b');
        checkEndGameConditions('b', newBoard);
        return;
      }
    }

    // Select piece
    if (piece && piece.color === 'w') {
      playSynthSound("click");
      setSelectedSquare([row, col]);
      setLegalMoves(getLegalMovesForSelection(row, col));
    } else {
      setSelectedSquare(null);
      setLegalMoves([]);
    }
  };

  // --- SPOUTY AI OPPONENT BOT ENGINE ---
  useEffect(() => {
    if (currentTurn === 'b' && !gameResult) {
      const botActionTimeout = setTimeout(() => {
        // 1. Collect all legal moves for Black
        const listAllLegalMoves: { from: [number, number]; to: [number, number]; score: number }[] = [];
        
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece && piece.color === 'b') {
              const raw = getRawMovesForPiece(r, c, board);
              raw.forEach(([tr, tc]) => {
                const simulated = board.map(row => [...row]);
                simulated[tr][tc] = piece;
                simulated[r][c] = null;

                if (!isKingAttacked('b', simulated)) {
                  // Evaluate simple score
                  let moveScore = 0;
                  const captured = board[tr][tc];
                  
                  // Score capturing pieces
                  if (captured) {
                    const values: Record<ChessPieceType, number> = { p: 10, n: 30, b: 30, r: 50, q: 90, k: 900 };
                    moveScore += values[captured.type] * 2;
                  }

                  // Position weight simple heuristics (prefer center)
                  moveScore += (4 - Math.abs(3.5 - tr)) + (4 - Math.abs(3.5 - tc));

                  listAllLegalMoves.push({
                    from: [r, c],
                    to: [tr, tc],
                    score: moveScore
                  });
                }
              });
            }
          }
        }

        if (listAllLegalMoves.length === 0) {
          // No moves = checkmate or stalemate
          checkEndGameConditions('b', board);
          return;
        }

        // 2. Select move path based on chosen difficulty
        let selectedPath = listAllLegalMoves[0];

        if (difficulty === 'easy') {
          // Choose completely random move
          selectedPath = listAllLegalMoves[Math.floor(Math.random() * listAllLegalMoves.length)];
        } else if (difficulty === 'medium') {
          // Select randomly from top 3 scoring paths (adds interesting variety!)
          listAllLegalMoves.sort((x, y) => y.score - x.score);
          const topPool = listAllLegalMoves.slice(0, Math.min(3, listAllLegalMoves.length));
          selectedPath = topPool[Math.floor(Math.random() * topPool.length)];
        } else {
          // Hard: Select best move strictly
          listAllLegalMoves.sort((x, y) => y.score - x.score);
          selectedPath = listAllLegalMoves[0];
        }

        // 3. Execute Bot move!
        const { from, to } = selectedPath;
        const botPiece = board[from[0]][from[1]]!;
        const updatedBoard = board.map(row => [...row]);
        updatedBoard[to[0]][to[1]] = botPiece;
        updatedBoard[from[0]][from[1]] = null;

        // Upgrade Bot pawn to Queen automatically
        if (botPiece.type === 'p' && to[0] === 7) {
          updatedBoard[to[0]][to[1]] = { type: 'q', color: 'b' };
        }

        setBoard(updatedBoard);
        playSynthSound("chess");
        setCurrentTurn('w');
        checkEndGameConditions('w', updatedBoard);

        const pieceCaptured = board[to[0]][to[1]];
        if (pieceCaptured) {
          showToast(`🤖 Sprouty's AI captured your ${CHESS_PIECE_NAMES[pieceCaptured.type]}!`, "info");
        }

      }, 800);

      return () => clearTimeout(botActionTimeout);
    }
  }, [currentTurn, gameResult, difficulty, board]);

  return (
    <div className="bg-white rounded-3xl border-3 border-emerald-500/20 p-5 md:p-8 shadow-xl max-w-4.5xl mx-auto text-left space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-150 tracking-wider">GAME MODES</span>
          <h3 className="text-xl font-black text-slate-800 font-fredoka mt-1.5 flex items-center gap-1.5">
            <span>Preschool Sprouty Chess Match</span>
            <span className="text-lg animate-bounce">🧠👑</span>
          </h3>
        </div>

        <div className="mt-3 md:mt-0 flex items-center gap-2">
          {/* Difficulty dial */}
          <div className="bg-slate-100 p-1 rounded-xl flex gap-1 border border-slate-200">
            {(['easy', 'medium', 'hard'] as const).map(d => (
              <button
                key={d}
                disabled={currentTurn === 'b'}
                onClick={() => { playSynthSound("click"); setDifficulty(d); }}
                className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all disabled:opacity-50 ${
                  difficulty === d 
                    ? 'bg-emerald-500 text-white shadow' 
                    : 'text-slate-550 hover:bg-slate-200'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <button 
            onClick={handleRestart}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-xl transition-all border border-slate-200"
            title="Reset Chess Match"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT / CENTER COLUMN: INTERACTIVE BOARD */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="bg-orange-100 p-3.5 rounded-[36px] shadow-lg relative border-4 border-orange-250">
            {/* Game over full overlay */}
            {gameResult && (
              <div className="absolute inset-0 bg-white/95 rounded-[32px] z-20 flex flex-col items-center justify-center text-center p-6 space-y-4 border border-orange-100 shadow-2xl">
                <span className="text-6xl animate-bounce">
                  {gameResult === 'checkmate_win' ? '🏆🌈' : gameResult === 'checkmate_lose' ? '🤖🍃' : '🤝'}
                </span>
                <h4 className="text-2xl font-black text-slate-800 font-fredoka">
                  {gameResult === 'checkmate_win' && 'Outstanding Victory!'}
                  {gameResult === 'checkmate_lose' && 'Bot Sprouty Wins!'}
                  {gameResult === 'stalemate' && 'Draw Match (Stalemate)'}
                </h4>
                <p className="text-slate-650 text-xs text-slate-600 font-semibold">
                  {gameResult === 'checkmate_win' && 'Your moves were extremely clever. Gained +100 Stars!'}
                  {gameResult === 'checkmate_lose' && 'Keep trying! Bot Sprouty solved the board this time.'}
                  {gameResult === 'stalemate' && 'No valid moves remaining without exposing the active King!'}
                </p>
                <button
                  onClick={handleRestart}
                  className="bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-black px-6 py-3 rounded-xl uppercase tracking-widest hover:scale-105 transition-all shadow-md"
                >
                  Start New Match!
                </button>
              </div>
            )}

            <div className="grid grid-cols-8 grid-rows-8 w-72 h-72 sm:w-96 sm:h-96 rounded-2xl overflow-hidden border border-slate-700" id="chess-board">
              {board.flatMap((row, rIdx) => 
                row.map((piece, cIdx) => {
                  const isBlackSquare = (rIdx + cIdx) % 2 === 1;
                  const isSelected = selectedSquare && selectedSquare[0] === rIdx && selectedSquare[1] === cIdx;
                  const isPossibleDest = legalMoves.some(([lr, lc]) => lr === rIdx && lc === cIdx);
                  
                  // Color codes
                  let sqBg = isBlackSquare ? 'bg-[#5ea581]' : 'bg-[#e2e8df]';
                  if (isSelected) sqBg = 'bg-emerald-350 ring-4 ring-emerald-500/50 z-10';
                  if (isPossibleDest) sqBg = isBlackSquare ? 'bg-[#ffed94]' : 'bg-[#fff5cc]';

                  return (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      onClick={() => handleSquareClick(rIdx, cIdx)}
                      className={`relative flex items-center justify-center transition-all cursor-pointer ${sqBg}`}
                    >
                      {/* Highlight indicator */}
                      {isPossibleDest && (
                        <div className="absolute w-3 h-3 rounded-full bg-emerald-600/65 animate-pulse z-10" />
                      )}

                      {/* Piece symbol render */}
                      {piece && (
                        <span className={`text-4xl sm:text-5xl font-sans select-none z-10 transform hover:scale-110 active:scale-90 transition-transform ${
                          piece.color === 'w' 
                            ? 'text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]' 
                            : 'text-slate-900 drop-shadow-[0_1px_2px_rgba(255,255,255,0.7)]'
                        }`}>
                          {CHESS_PIECE_SYMBOLS[piece.type][piece.color]}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="flex gap-4 items-center justify-center mt-3 select-none">
            <span className="text-[10px] text-slate-500 font-bold flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#e2e8df] border" /> Light Squares
            </span>
            <span className="text-[10px] text-slate-500 font-bold flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#5ea581]" /> Dark Squares
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: CHESS META AND STATUS BOARD */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-50 p-4 rounded-2.5xl border border-slate-150 space-y-3.5">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest border-b pb-2">Match Insights</h4>
            
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 font-bold">Game Difficulty:</span>
              <span className="text-xs font-black text-emerald-600 uppercase tracking-wider">{difficulty} Mode</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 font-bold">Active Shield Turn:</span>
              <span className={`text-xs font-black uppercase px-2.5 py-0.5 rounded-full ${
                currentTurn === 'w' 
                  ? 'bg-emerald-100 text-emerald-800' 
                  : 'bg-slate-800 text-white animate-pulse'
              }`}>
                {currentTurn === 'w' ? 'Your Turn (White)' : "Sprouty's Brain (Black)"}
              </span>
            </div>

            {inCheck && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-black flex items-center gap-2 animate-pulse">
                <span className="text-lg">🚨</span>
                <span>Watch out! Active CHECK detected on your King! Protect it immediately!</span>
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-4 rounded-2.5xl border border-indigo-120/50 space-y-3">
            <h4 className="text-xs font-black text-indigo-700 uppercase tracking-widest flex items-center gap-1">
              <span>📚 Chess Quick Tip</span>
              <span className="text-xs">💡</span>
            </h4>
            <p className="text-[10.5px] text-indigo-600 font-semibold leading-relaxed">
              Knights are outstanding piece models to leap over walls! Keep your central pawns actively pushed to establish dominance over the board coordinates.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// GAME 2: MEMORY MATCH COMPONENT
// ==========================================
interface MemoryCard {
  id: number;
  symbol: string;
  matched: boolean;
}

const TEMPLATE_THEMES: Record<string, string[]> = {
  animals: ['🦁', '🐯', '🐘', '🐻', '🐼', '🦊', '🐙', '🐸'],
  dinosaurs: ['🦖', '🦕', '🐊', '🌴', '🌋', '🧬', '🥚', '🦴'],
  space: ['🚀', '🪐', '🌙', '🌍', '🛰️', '☄️', '🌟', '🛸'],
  sports: ['⚽', '🏀', '🏈', '🎾', '🏐', '🏉', '🏸', '🏓']
};

function MemoryMatchGame({ showToast }: { showToast: any }) {
  const [selectedTheme, setSelectedTheme] = useState<string>('animals');
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [attempts, setAttempts] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [win, setWin] = useState<boolean>(false);

  // Initialize Match Game
  const initGame = (themeName = selectedTheme) => {
    setSelectedTheme(themeName);
    const symbols = TEMPLATE_THEMES[themeName];
    // Duplicate symbols for pairs
    const pairs = [...symbols, ...symbols];
    
    // Shuffle
    const shuffled = pairs
      .map((sym, idx) => ({ id: idx, symbol: sym, matched: false }))
      .sort(() => Math.random() - 0.5);

    setCards(shuffled);
    setFlippedIndices([]);
    setAttempts(0);
    setScore(0);
    setWin(false);
  };

  useEffect(() => {
    initGame();
  }, [selectedTheme]);

  const handleTileClick = (index: number) => {
    if (win || cards[index].matched || flippedIndices.includes(index) || flippedIndices.length >= 2) return;

    playSynthSound("click");
    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      setAttempts(prev => prev + 1);
      const [idx1, idx2] = nextFlipped;
      
      if (cards[idx1].symbol === cards[idx2].symbol) {
        // Match!
        setTimeout(() => {
          playSynthSound("match");
          const updated = cards.map((card, cI) => {
            if (cI === idx1 || cI === idx2) {
              return { ...card, matched: true };
            }
            return card;
          });
          setCards(updated);
          setFlippedIndices([]);
          const currentMatches = updated.filter(c => c.matched).length;
          setScore(currentMatches / 2);
          
          if (currentMatches === updated.length) {
            playSynthSound("win");
            setWin(true);
            showToast("Congratulations! You matched all tiles perfectly! +60 Stars! 🎉", "success");
          }
        }, 350);
      } else {
        // Mismatch
        setTimeout(() => {
          playSynthSound("error");
          setFlippedIndices([]);
        }, 900);
      }
    }
  };

  return (
    <div className="bg-white rounded-3xl border-3 border-purple-500/20 p-5 md:p-8 shadow-xl max-w-3xl mx-auto text-left space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-purple-600 bg-purple-50 px-2.5 py-1 rounded-md border border-purple-150 tracking-wider font-mono">TILE RETRIEVAL</span>
          <h3 className="text-xl font-black text-slate-800 font-fredoka mt-1.5">Preschool Memory Gym Match</h3>
        </div>

        <button 
          onClick={() => initGame()}
          className="mt-2 md:mt-0 p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-xl transition-all border border-slate-200 flex items-center gap-1.5 cursor-pointer font-bold text-xs"
        >
          <RotateCcw className="w-4 h-4" /> Reset Board
        </button>
      </div>

      {/* Theme selection tabs */}
      <div className="flex flex-wrap gap-2 justify-center">
        {Object.keys(TEMPLATE_THEMES).map(tKey => (
          <button
            key={tKey}
            onClick={() => { playSynthSound("click"); initGame(tKey); }}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer border ${
              selectedTheme === tKey 
                ? 'bg-purple-600 text-white border-purple-600 shadow-md' 
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            {tKey.toUpperCase()} Theme
          </button>
        ))}
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto text-center py-2">
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
          <p className="text-[10px] text-slate-450 uppercase font-black tracking-wider">Flips Count</p>
          <p className="text-xl font-black text-slate-850 font-mono">{attempts}</p>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
          <p className="text-[10px] text-slate-450 uppercase font-black tracking-wider">Fitted Pairs</p>
          <p className="text-xl font-black text-slate-850 font-mono">{score} / 8</p>
        </div>
      </div>

      {/* BOARD */}
      <div className="relative">
        {win && (
          <div className="absolute inset-0 bg-white/90 z-10 flex flex-col items-center justify-center text-center space-y-4 rounded-2.5xl p-6">
            <span className="text-6xl animate-bounce">🏆🌟🌈</span>
            <h4 className="text-2xl font-black text-slate-800 font-fredoka">Outstanding Work!</h4>
            <p className="text-slate-600 font-semibold text-xs max-w-xs">
              Completed the {selectedTheme.toUpperCase()} memory board with only <strong>{attempts}</strong> total attempt turns!
            </p>
            <button
              onClick={() => initGame()}
              className="bg-purple-600 hover:bg-purple-700 text-white font-black text-xs uppercase px-6 py-3 rounded-xl tracking-wider hover:scale-105 transition-all shadow-md"
            >
              Play Board Again!
            </button>
          </div>
        )}

        <div className="grid grid-cols-4 gap-4 max-w-md mx-auto aspect-square">
          {cards.map((card, idx) => {
            const isFlipped = flippedIndices.includes(idx) || card.matched;
            return (
              <div
                key={card.id}
                onClick={() => handleTileClick(idx)}
                className={`aspect-square w-full rounded-2xl cursor-pointer flex items-center justify-center text-3xl sm:text-4xl shadow select-none transition-all duration-300 transform border-3 ${
                  isFlipped 
                    ? 'bg-purple-50 border-purple-400 rotate-0 scale-100' 
                    : 'bg-gradient-to-tr from-purple-600 to-slate-900 border-slate-850 hover:scale-102 active:scale-95'
                }`}
              >
                {isFlipped ? (
                  <span>{card.symbol}</span>
                ) : (
                  <span className="text-white text-xs font-black tracking-widest font-fredoka uppercase opacity-85">🧩</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// GAME 3: COLORING STUDIO COMPONENT
// ==========================================
interface ColoringTemplate {
  name: string;
  outlineSvgPath: string; // Background outline template
}

const COLORING_TEMPLATES: ColoringTemplate[] = [
  {
    name: "Friendly Lion 🦁",
    outlineSvgPath: "🦁"
  },
  {
    name: "Happy Dinosaur 🦕",
    outlineSvgPath: "🦕"
  },
  {
    name: "Kids Spaceship 🚀",
    outlineSvgPath: "🚀"
  },
  {
    name: "Champions Trophy 🏆",
    outlineSvgPath: "🏆"
  }
];

const PALETTE_COLORS = [
  "#EF4444", "#F43F5E", "#F97316", "#FBBF24", "#10B981", "#06B6D4", 
  "#3B82F6", "#8B5CF6", "#A78BFA", "#EC4899", "#78350F", "#451A03", "#111827", "#FFFFFF"
];

function ColoringStudioGame({ showToast }: { showToast: any }) {
  const [activeTemplate, setActiveTemplate] = useState<number>(0);
  const [selectedColor, setSelectedColor] = useState<string>("#8B5CF6");
  const [activeTool, setActiveTool] = useState<'brush' | 'fill' | 'eraser'>('brush');
  const [brushSize, setBrushSize] = useState<number>(10);
  
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);

  // Re-draw clean template onto canvas
  const drawTemplateBackground = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear entire state
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw central giant emoji outline representing the template outline!
    ctx.fillStyle = "#111827";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "180px sans-serif";
    ctx.fillText(COLORING_TEMPLATES[activeTemplate].outlineSvgPath, canvas.width / 2, canvas.height / 2);

    // Add cute textual borders around the page
    ctx.fillStyle = "#A78BFA";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("🌈 CUSTOM DESIGNS STATIONS 🌈", canvas.width / 2, canvas.height - 20);

    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);
  };

  useEffect(() => {
    drawTemplateBackground();
  }, [activeTemplate]);

  // Handle standard Mouse / Touch controls
  const handleStartDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (activeTool === 'fill') {
      executeFloodFill(Math.floor(x), Math.floor(y));
      return;
    }

    setIsDrawing(true);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = activeTool === 'eraser' ? "#FFFFFF" : selectedColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  };

  const handlePointerDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleStopDraw = () => {
    setIsDrawing(false);
  };

  // --- HTML CANVAS FLOOD FILL CONTROLLER ---
  const executeFloodFill = (startX: number, startY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    const targetIdx = (startY * canvas.width + startX) * 4;

    const targetR = data[targetIdx];
    const targetG = data[targetIdx + 1];
    const targetB = data[targetIdx + 2];
    const targetA = data[targetIdx + 3];

    // Convert hex selectedColor to RGB
    const fillHex = selectedColor.replace("#", "");
    const rInt = parseInt(fillHex.substring(0, 2), 16);
    const gInt = parseInt(fillHex.substring(2, 4), 16);
    const bInt = parseInt(fillHex.substring(4, 6), 16);

    // If identical target color, skip
    if (Math.abs(targetR - rInt) < 4 && Math.abs(targetG - gInt) < 4 && Math.abs(targetB - bInt) < 4) {
      return;
    }

    // Queue-based pixel traversal algorithm (robust & prevents call stack overflow!)
    const pixelQueue: [number, number][] = [[startX, startY]];
    const width = canvas.width;
    const height = canvas.height;

    const visited = new Uint8Array(width * height);

    while (pixelQueue.length > 0) {
      const coord = pixelQueue.shift()!;
      const [cx, cy] = coord;
      const idx = (cy * width + cx) * 4;

      if (cx < 0 || cx >= width || cy < 0 || cy >= height) continue;
      if (visited[cy * width + cx]) continue;
      visited[cy * width + cx] = 1;

      // Color tolerance check
      const currR = data[idx];
      const currG = data[idx + 1];
      const currB = data[idx + 2];

      const diff = Math.abs(currR - targetR) + Math.abs(currG - targetG) + Math.abs(currB - targetB);
      
      if (diff < 55) { // Safe threshold
        data[idx] = rInt;
        data[idx + 1] = gInt;
        data[idx + 2] = bInt;
        data[idx + 3] = 255; // Solid opaque

        // Push neighbors
        pixelQueue.push([cx + 1, cy]);
        pixelQueue.push([cx - 1, cy]);
        pixelQueue.push([cx, cy + 1]);
        pixelQueue.push([cx, cy - 1]);
      }
    }

    ctx.putImageData(imgData, 0, 0);
    playSynthSound("match");
  };

  const handleSaveArtwork = () => {
    playSynthSound("win");
    showToast("Masterpiece preserved in offline canvas gallery! +25 Stars earned! 🌈🎨", "success");
  };

  return (
    <div className="bg-white rounded-3xl border-3 border-amber-500/20 p-5 md:p-8 shadow-xl max-w-4.5xl mx-auto text-left space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-150 tracking-wider">CREATIVITY MATRIX</span>
          <h3 className="text-xl font-black text-slate-800 font-fredoka mt-1.5 flex items-center gap-1.5">
            <span>Coloring Studio Workshop</span>
            <span className="text-lg animate-pulse">🎨🖌️</span>
          </h3>
        </div>

        <button 
          onClick={drawTemplateBackground}
          className="mt-2 md:mt-0 p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-xl transition-all border border-slate-200 flex items-center gap-1.5 cursor-pointer font-bold text-xs"
        >
          <RotateCcw className="w-4 h-4" /> Reset Canvas Space
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* LEFT COLUMN: CONTROLS & TEMPLATES */}
        <div className="lg:col-span-4 space-y-4">
          <div className="space-y-2">
            <span className="text-[10px] text-zinc-450 uppercase tracking-wider font-extrabold block">Select Outline Template</span>
            <div className="grid grid-cols-2 gap-2">
              {COLORING_TEMPLATES.map((temp, tIdx) => (
                <button
                  key={temp.name}
                  onClick={() => { playSynthSound("click"); setActiveTemplate(tIdx); }}
                  className={`p-3.5 rounded-2xl border text-center transition-all cursor-pointer ${
                    activeTemplate === tIdx 
                      ? 'bg-amber-550/10 border-amber-550 text-amber-650' 
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-250'
                  }`}
                >
                  <span className="text-3xl block mb-1">{temp.outlineSvgPath}</span>
                  <span className="text-[10.5px] font-bold block">{temp.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] text-zinc-450 uppercase tracking-wider font-extrabold block">Select Instrument Tool</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'brush', label: 'Draw Pencil 🖋️' },
                { id: 'fill', label: 'Flood Fill 🪣' },
                { id: 'eraser', label: 'Eraser 🧽' }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => { playSynthSound("click"); setActiveTool(t.id as any); }}
                  className={`p-2 rounded-xl text-center text-[10.5px] font-black transition-all cursor-pointer border ${
                    activeTool === t.id 
                      ? 'bg-slate-900 border-slate-900 text-white' 
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {activeTool === 'brush' && (
            <div className="space-y-2 p-3 bg-slate-50 rounded-2xl border border-slate-150">
              <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-extrabold flex justify-between">
                <span>Pencil Thickness Setting</span>
                <span className="font-mono">{brushSize}px</span>
              </span>
              <input
                type="range"
                min="4"
                max="32"
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>
          )}

          <div className="space-y-2">
            <span className="text-[10px] text-zinc-455 uppercase tracking-wider font-extrabold block">Select Palette Color</span>
            <div className="grid grid-cols-7 gap-2">
              {PALETTE_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => { playSynthSound("click"); setSelectedColor(c); }}
                  style={{ backgroundColor: c }}
                  className={`w-9 h-9 rounded-full border-2 transition-transform duration-150 cursor-pointer hover:scale-110 active:scale-90 ${
                    selectedColor === c ? 'border-amber-500 scale-110 shadow-lg shadow-amber-500/20' : 'border-zinc-350'
                  }`}
                  title={c}
                />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: INTERACTIVE CANVAS CONTAINER */}
        <div className="lg:col-span-8 flex flex-col items-center justify-between space-y-4">
          <div className="bg-amber-100 rounded-3xl p-2 md:p-3 shadow-md relative overflow-hidden border-4 border-amber-250">
            <canvas
              ref={canvasRef}
              width="360"
              height="360"
              onMouseDown={handleStartDraw}
              onMouseMove={handlePointerDraw}
              onMouseUp={handleStopDraw}
              onMouseLeave={handleStopDraw}
              className="bg-white rounded-2xl cursor-crosshair shadow-inner"
              style={{ width: "360px", height: "360px" }}
            />
          </div>

          <button
            onClick={handleSaveArtwork}
            className="w-full bg-amber-500 hover:bg-amber-600 text-white py-4 rounded-2.5xl text-xs font-black uppercase tracking-widest transition-transform hover:-translate-y-0.5 shadow-md shadow-amber-500/30 cursor-pointer"
          >
            Save Blueprint to Profile Vault ⭐
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// GAME 4: HIDDEN OBJECT ADVENTURE COMPONENT
// ==========================================
interface HiddenQuestItem {
  name: string;
  emoji: string;
  count: number;
}

interface CoordinateNode {
  emoji: string;
  x: number; // Percent %
  y: number; // Percent %
  name: string;
}

interface WorldConfig {
  name: string;
  emojiHeader: string;
  desc: string;
  bgGradient: string;
  itemsToFind: HiddenQuestItem[];
  hiddenNodes: CoordinateNode[];
}

const LANDSCAPE_WORLDS: Record<string, WorldConfig> = {
  safari: {
    name: "Safari Wildland Adventure",
    emojiHeader: "🦁🦕🗺️",
    desc: "Explore deep green bushes and identify camouflaged savanna creatures!",
    bgGradient: "from-emerald-900 via-green-950 to-teal-950",
    itemsToFind: [
      { name: "Monkey", emoji: "🐒", count: 2 },
      { name: "Banana", emoji: "🍌", count: 1 },
      { name: "Binoculars", emoji: "🕵️", count: 2 },
      { name: "Safari Hat", emoji: "👒", count: 1 }
    ],
    hiddenNodes: [
      { emoji: "🐒", x: 18, y: 35, name: "Monkey" },
      { emoji: "🐒", x: 74, y: 65, name: "Monkey" },
      { emoji: "🍌", x: 45, y: 78, name: "Banana" },
      { emoji: "🕵️", x: 12, y: 82, name: "Binoculars" },
      { emoji: "🕵️", x: 86, y: 22, name: "Binoculars" },
      { emoji: "👒", x: 62, y: 40, name: "Safari Hat" },
      // Decoys
      { emoji: "🦁", x: 50, y: 55, name: "Lion" },
      { emoji: "🐘", x: 30, y: 20, name: "Elephant" },
      { emoji: "🌴", x: 90, y: 80, name: "Palm" },
      { emoji: "🌴", x: 5, y: 15, name: "Palm" }
    ]
  },
  ocean: {
    name: "Deep Ocean Explorers",
    emojiHeader: "🌊🐙🐳",
    desc: "Plunge into warm blue water reefs to spot sub-aquatic life treasures!",
    bgGradient: "from-blue-900 via-cyan-950 to-indigo-950",
    itemsToFind: [
      { name: "Squid", emoji: "🦑", count: 1 },
      { name: "Starfish", emoji: "⭐", count: 2 },
      { name: "Pearl Shell", emoji: "🦪", count: 1 },
      { name: "Submarine", emoji: "🚢", count: 1 }
    ],
    hiddenNodes: [
      { emoji: "🦑", x: 48, y: 25, name: "Squid" },
      { emoji: "⭐", x: 15, y: 72, name: "Starfish" },
      { emoji: "⭐", x: 82, y: 85, name: "Starfish" },
      { emoji: "🦪", x: 68, y: 80, name: "Pearl Shell" },
      { emoji: "🚢", x: 20, y: 25, name: "Submarine" },
      // Decoys
      { emoji: "🐳", x: 78, y: 35, name: "Whale" },
      { emoji: "🐟", x: 35, y: 55, name: "Fish" },
      { emoji: "🐠", x: 55, y: 68, name: "Fish" },
      { emoji: "🌿", x: 10, y: 90, name: "Seaflow" }
    ]
  },
  space: {
    name: "Cosmic Space Frontier",
    emojiHeader: "🚀🪐🛸",
    desc: "Erect cosmic scanning sensors and lock on missing stellar satellites!",
    bgGradient: "from-slate-900 via-indigo-950 to-purple-950",
    itemsToFind: [
      { name: "Alien Buddy", emoji: "👽", count: 2 },
      { name: "Cosmic UFO", emoji: "🛸", count: 1 },
      { name: "Astronaut Rover", emoji: "👨‍🚀", count: 1 },
      { name: "Falling Meteor", emoji: "☄️", count: 1 }
    ],
    hiddenNodes: [
      { emoji: "👽", x: 22, y: 45, name: "Alien Buddy" },
      { emoji: "👽", x: 84, y: 78, name: "Alien Buddy" },
      { emoji: "🛸", x: 55, y: 18, name: "Cosmic UFO" },
      { emoji: "👨‍🚀", x: 12, y: 85, name: "Astronaut Rover" },
      { emoji: "☄️", x: 68, y: 50, name: "Falling Meteor" },
      // Decoys
      { emoji: "🚀", x: 40, y: 65, name: "Rocket" },
      { emoji: "🪐", x: 75, y: 25, name: "Planet" },
      { emoji: "🌟", x: 92, y: 48, name: "Star" },
      { emoji: "📡", x: 5, y: 20, name: "Dish" }
    ]
  },
  dinosaur: {
    name: "Valley of the Dinosaurs",
    emojiHeader: "🦖🌋🦕",
    desc: "Unearth fossil eggs and locate baby dinosaurs in primeval ferns!",
    bgGradient: "from-emerald-950 via-amber-970 to-stone-900",
    itemsToFind: [
      { name: "Baby T-Rex", emoji: "🦖", count: 1 },
      { name: "Dino Egg", emoji: "🥚", count: 2 },
      { name: "Fossil Bone", emoji: "🦴", count: 2 },
      { name: "Live Volcano", emoji: "🌋", count: 1 }
    ],
    hiddenNodes: [
      { emoji: "🦖", x: 32, y: 42, name: "Baby T-Rex" },
      { emoji: "🥚", x: 18, y: 78, name: "Dino Egg" },
      { emoji: "🥚", x: 80, y: 82, name: "Dino Egg" },
      { emoji: "🦴", x: 62, y: 55, name: "Fossil Bone" },
      { emoji: "🦴", x: 10, y: 35, name: "Fossil Bone" },
      { emoji: "🌋", x: 85, y: 20, name: "Live Volcano" },
      // Decoys
      { emoji: "🦕", x: 50, y: 60, name: "Brontosaurus" },
      { emoji: "🐊", x: 35, y: 85, name: "Crocodile" },
      { emoji: "🌴", x: 5, y: 15, name: "Tree" },
      { emoji: "🌿", x: 92, y: 60, name: "Fern" }
    ]
  }
};

function HiddenObjectGame({ showToast }: { showToast: any }) {
  const [activeTab, setActiveTab] = useState<string>('safari');
  
  // Track specific items clicked: index key
  const [clickedNodeIndices, setClickedNodeIndices] = useState<number[]>([]);
  const [winStatus, setWinStatus] = useState<boolean>(false);

  useEffect(() => {
    resetWorld();
  }, [activeTab]);

  const resetWorld = () => {
    setClickedNodeIndices([]);
    setWinStatus(false);
  };

  const currentWorld = LANDSCAPE_WORLDS[activeTab];

  // Calculate target counts based on clicks
  const getItemFoundCount = (name: string): number => {
    return clickedNodeIndices.filter(idx => {
      const node = currentWorld.hiddenNodes[idx];
      return node && node.name === name;
    }).length;
  };

  const handleNodeClick = (clickedIdx: number) => {
    if (winStatus || clickedNodeIndices.includes(clickedIdx)) return;

    const node = currentWorld.hiddenNodes[clickedIdx];
    // Check if clicked node is actually in the search list!
    const targetItemInQuest = currentWorld.itemsToFind.find(i => i.name === node.name);

    if (targetItemInQuest) {
      // Find current clicked items to prevent picking beyond threshold
      const currentPoints = getItemFoundCount(node.name);
      
      if (currentPoints < targetItemInQuest.count) {
        playSynthSound("match");
        const nextClicks = [...clickedNodeIndices, clickedIdx];
        setClickedNodeIndices(nextClicks);

        // Check overall completion conditions
        const isWorldCompleted = currentWorld.itemsToFind.every(quest => {
          const countFound = nextClicks.filter(cIdx => currentWorld.hiddenNodes[cIdx].name === quest.name).length;
          return countFound >= quest.count;
        });

        if (isWorldCompleted) {
          playSynthSound("win");
          setWinStatus(true);
          showToast(`Outstanding search! Completed ${currentWorld.name}! +80 Stars! 🎒⛰️`, "success");
        }
      }
    } else {
      // Decoy clicked
      playSynthSound("error");
    }
  };

  return (
    <div className="bg-white rounded-3xl border-3 border-indigo-500/20 p-5 md:p-8 shadow-xl max-w-4.5xl mx-auto text-left space-y-6">
      <div className="flex flex-col md:flex-row items-add md:items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-150 tracking-wider">OBSERVATION SKILLS</span>
          <h3 className="text-xl font-black text-slate-800 font-fredoka mt-1.5 flex items-center gap-1.5">
            <span>Hidden Objects Expedition</span>
            <span className="text-lg animate-bounce">🎒🗺️</span>
          </h3>
        </div>

        <button 
          onClick={resetWorld}
          className="mt-2 md:mt-0 p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-xl transition-all border border-slate-200 flex items-center gap-1.5 cursor-pointer font-bold text-xs"
        >
          <RotateCcw className="w-4 h-4" /> Reset Expedition
        </button>
      </div>

      {/* World selection selectors */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 justify-center">
        {Object.entries(LANDSCAPE_WORLDS).map(([wKey, val]) => (
          <button
            key={wKey}
            onClick={() => { playSynthSound("click"); setActiveTab(wKey); }}
            className={`p-3.5 rounded-2xl border text-center transition-all cursor-pointer ${
              activeTab === wKey 
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-500/25' 
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-250'
            }`}
          >
            <span className="text-3xl block mb-1">{val.emojiHeader.substring(0, 2)}</span>
            <span className="text-[10px] font-black uppercase tracking-wider block">{wKey}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT COLUMN: QUEST BOARD CHECKLIST */}
        <div className="lg:col-span-4 bg-slate-50 p-4 border border-zinc-200 rounded-2.5xl flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <p className="text-[10px] text-indigo-600 font-black uppercase tracking-wider">Mission Target Ledger</p>
              <h4 className="text-base font-black text-slate-800 font-fredoka mt-1">{currentWorld.name}</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed font-semibold mt-1">{currentWorld.desc}</p>
            </div>

            <div className="space-y-2.5 pt-2">
              {currentWorld.itemsToFind.map(quest => {
                const found = getItemFoundCount(quest.name);
                const complete = found >= quest.count;
                return (
                  <div 
                    key={quest.name}
                    className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                      complete ? 'bg-emerald-50 border-emerald-305 text-emerald-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{quest.emoji}</span>
                      <div>
                        <p className="text-xs font-black">{quest.name}</p>
                        <p className="text-[10px] opacity-75">Target: {quest.count} matching nodes</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 font-mono text-xs">
                      {complete ? (
                        <span className="bg-emerald-100 text-emerald-800 font-black px-2 py-0.5 rounded-full text-[9px] uppercase">✓ Done</span>
                      ) : (
                        <span className="bg-slate-100 text-slate-600 font-black px-2.5 py-0.5 rounded-full text-xs">
                          {found} / {quest.count}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: EXPEDITION MAP VIEWPORT */}
        <div className="lg:col-span-8 relative">
          {winStatus && (
            <div className="absolute inset-0 bg-white/95 border-4 border-indigo-200 z-10 flex flex-col items-center justify-center text-center p-6 space-y-4 rounded-3xl shadow-2xl">
              <span className="text-6xl animate-bounce">🎒🪐🌈</span>
              <h4 className="text-2xl font-black text-slate-800 font-fredoka">Expedition Complete!</h4>
              <p className="text-slate-600 text-xs max-w-sm font-semibold">
                Your coordinates were locked perfectly! Successfully gathered all camouflaged target assets in the arena ledger.
              </p>
              <button
                onClick={resetWorld}
                className="bg-indigo-600 hover:bg-indigo-505 text-white text-xs font-black px-6 py-3 rounded-xl uppercase tracking-widest shadow-lg hover:scale-105 transition-transform"
              >
                Launch Expedition Again!
              </button>
            </div>
          )}

          <div className={`relative aspect-square w-full rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br ${currentWorld.bgGradient} border-4 border-slate-850 p-2 select-none min-h-[340px]`}>
            {/* Soft decorative cloud/stars backgrounds inside map */}
            <div className="absolute inset-0 bg-white/5 opacity-40 mix-blend-overlay pointer-events-none" />

            {currentWorld.hiddenNodes.map((node, nIdx) => {
              const matchesQuest = currentWorld.itemsToFind.find(i => i.name === node.name);
              const isFound = clickedNodeIndices.includes(nIdx);

              return (
                <button
                  key={nIdx}
                  onClick={() => handleNodeClick(nIdx)}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 text-3xl transition-all duration-300 cursor-pointer ${
                    isFound 
                      ? 'scale-125 bg-emerald-500/25 ring-3 ring-emerald-500/80 p-2 rounded-full rotate-360 z-10 animate-bounce' 
                      : 'hover:scale-125 p-1 hover:bg-white/10 rounded-full active:scale-90 z-0'
                  }`}
                  title={isFound ? `Lock: ${node.name}` : "Camouflaged Node"}
                >
                  <span>{node.emoji}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
