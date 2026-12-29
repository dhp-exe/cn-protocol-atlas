import type { ReactNode } from "react";

export interface ParamRow {
  symbol: ReactNode;
  meaning: ReactNode;
  mono?: boolean;
}

interface FormulaUnitProps {
  label?: string;
  equation: ReactNode;
  params: ParamRow[];
}

export function FormulaUnit({ label, equation, params }: FormulaUnitProps) {
  return (
    <div className="formula-unit">
      {label && <div className="formula-unit-lbl">{label}</div>}
      <div className="formula-box-wrap">
        <div className="formula-box-rect">{equation}</div>
      </div>
      <div className="param-where">Where:</div>
      <table className="param-table">
        <thead>
          <tr>
            <th>Symbol</th>
            <th>Meaning</th>
          </tr>
        </thead>
        <tbody>
          {params.map((p, idx) => (
            <tr key={idx}>
              <td className={p.mono ? "sym-mono" : undefined}>{p.symbol}</td>
              <td>{p.meaning}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Frac({ num, den }: { num: ReactNode; den: ReactNode }) {
  return (
    <span className="frac">
      <span>{num}</span>
      <span>{den}</span>
    </span>
  );
}
