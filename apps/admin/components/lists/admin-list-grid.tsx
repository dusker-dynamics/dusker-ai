"use client";

import { useMemo, type ReactNode } from "react";
import { useTable, type ColumnDef } from "@tanstack/react-table";
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  type DataGridFeatures,
} from "@/components/reui/data-grid/data-grid";
import { DataGridScrollArea } from "@/components/reui/data-grid/data-grid-scroll-area";
import { DataGridTable } from "@/components/reui/data-grid/data-grid-table";

// Pages supply only the ordered, visible cells from the authorized server page.
type DisplayRow = { id: string; cells: Record<string, ReactNode> };

export function AdminListGrid({
  label,
  rows,
  total,
}: {
  label: string;
  rows: DisplayRow[];
  total: number;
}) {
  const columns = useMemo<ColumnDef<DataGridFeatures, DisplayRow>[]>(
    () =>
      Object.keys(rows[0]?.cells ?? {}).map((header) => ({
        id: header,
        header,
        cell: ({ row }) => row.original.cells[header],
      })),
    [rows],
  );
  const table = useTable({
    features: dataGridFeatures,
    columns,
    data: rows,
    getRowId: (row: DisplayRow) => row.id,
    manualPagination: true,
    rowCount: total,
  });

  return (
    <div
      role="region"
      aria-label={label}
      className="min-w-0 border border-border bg-card"
    >
      <DataGrid
        table={table}
        recordCount={total}
        tableLayout={{ dense: true, headerBackground: true, width: "auto" }}
      >
        <DataGridContainer>
          <DataGridScrollArea orientation="horizontal">
            <DataGridTable />
          </DataGridScrollArea>
        </DataGridContainer>
      </DataGrid>
    </div>
  );
}
