// Ícones desenhados em SVG (sem depender de fonte de emoji no render).
import React from "react";
import { cores } from "./tema";

// Ícone de GPS (seta de navegação), desenhado: sem depender de emoji.
export const IconeGps: React.FC<{ tamanho: number }> = ({ tamanho }) => (
  <svg width={tamanho} height={tamanho} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={48} fill="#2f7de1" />
    <path d="M50 18 L74 78 L50 64 L26 78 Z" fill="#fff" />
  </svg>
);

// Ícone de compartilhar (três nós ligados).
export const IconeCompartilhar: React.FC<{ tamanho: number; cor: string }> = ({ tamanho, cor }) => (
  <svg width={tamanho} height={tamanho} viewBox="0 0 100 100">
    <line x1={72} y1={22} x2={28} y2={50} stroke={cor} strokeWidth={9} />
    <line x1={28} y1={50} x2={72} y2={78} stroke={cor} strokeWidth={9} />
    {[
      [72, 22],
      [28, 50],
      [72, 78],
    ].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r={15} fill={cor} />
    ))}
  </svg>
);

// Troféu (ironia: "o prêmio").
export const IconeTrofeu: React.FC<{ tamanho: number }> = ({ tamanho }) => (
  <svg width={tamanho} height={tamanho} viewBox="0 0 100 100">
    <path d="M28 14 H72 V38 C72 54 62 62 50 62 C38 62 28 54 28 38 Z" fill={cores.destaque} />
    <path d="M28 22 H14 C14 40 22 46 30 46" fill="none" stroke={cores.destaque} strokeWidth={6} />
    <path d="M72 22 H86 C86 40 78 46 70 46" fill="none" stroke={cores.destaque} strokeWidth={6} />
    <rect x={44} y={60} width={12} height={16} fill={cores.ouro} />
    <rect x={30} y={76} width={40} height={12} rx={3} fill={cores.ouro} />
  </svg>
);
