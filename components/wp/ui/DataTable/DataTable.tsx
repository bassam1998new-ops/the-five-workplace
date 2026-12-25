import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cx } from "../cx";

interface Column {
  readonly key: string;
  readonly header: string;
  /** Numbers line up on their ending edge, with digits of one width. */
  readonly numeric?: boolean;
}

interface Row {
  readonly id: string;
  /** By column key. The first column names the row. */
  readonly cells: Readonly<Record<string, ReactNode>>;
}

export interface DataTableProps extends Omit<ComponentProps<"table">, "children"> {
  /** What the table lists, for screen readers. */
  readonly label: string;
  readonly columns: readonly Column[];
  readonly rows: readonly Row[];
}

const CELL = "py-3.5 pe-3 align-middle";

const alignment = ({ numeric }: Column): string => (numeric ? "text-end tabular-nums" : "text-start");

export function DataTable({ label, columns, rows, className, ...props }: DataTableProps): ReactElement {
  return (
    <table {...props} className={cx("w-full border-collapse text-body", className)}>
      <caption className="sr-only">{label}</caption>
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.key}
              scope="col"
              className={cx("pe-3 pb-3 text-label font-semibold text-quiet", alignment(column))}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} className="border-t border-line">
            {columns.map((column, index) => {
              const Cell = index === 0 ? "th" : "td";
              return (
                <Cell
                  key={column.key}
                  {...(index === 0 && { scope: "row" })}
                  className={cx(CELL, "font-normal", alignment(column))}
                >
                  {row.cells[column.key]}
                </Cell>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
