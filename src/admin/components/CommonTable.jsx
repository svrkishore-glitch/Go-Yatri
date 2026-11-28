/**
 * COMMON TABLE COMPONENT
 * Reusable, enterprise-grade table for admin pages
 */

import React from "react";
import { Loader2, ChevronUp, ChevronDown } from "lucide-react";

export default function CommonTable({
  columns,
  data,
  loading,
  isEmpty,
  emptyMessage,
  onRowClick,
  expandableRow,
  rowActions,
  sortConfig,
  onSort,
}) {
  const [expandedId, setExpandedId] = React.useState(null);

  const handleSort = (columnKey) => {
    if (onSort) {
      onSort(columnKey);
    }
  };

  const getSortIcon = (columnKey) => {
    if (!sortConfig || sortConfig.key !== columnKey) return null;
    return sortConfig.direction === "asc" ? (
      <ChevronUp size={16} className="text-primary" />
    ) : (
      <ChevronDown size={16} className="text-primary" />
    );
  };

  if (loading) {
    return (
      <div className="overflow-hidden bg-white border border-gray-100 shadow-sm rounded-2xl">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <Loader2 size={32} className="text-primary animate-spin" />
            <p className="text-sm font-medium text-gray-500">Loading data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (isEmpty || data.length === 0) {
    return (
      <div className="overflow-hidden bg-white border border-gray-100 shadow-sm rounded-2xl">
        <div className="flex items-center justify-center h-48">
          <p className="text-center text-gray-500">
            {emptyMessage || "No data found"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden bg-white border border-gray-100 shadow-sm rounded-2xl">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-500 uppercase text-[11px] tracking-wider font-bold border-b border-gray-100">
            <tr>
              {expandableRow && <th className="w-12 px-6 py-4"></th>}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-6 py-4 ${col.sortable ? "cursor-pointer hover:bg-gray-100" : ""}`}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center gap-2">
                    <span>{col.label}</span>
                    {col.sortable && getSortIcon(col.key)}
                  </div>
                </th>
              ))}
              {rowActions && <th className="px-6 py-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map((row, idx) => (
              <React.Fragment key={row.id || idx}>
                <tr
                  className="transition-colors hover:bg-gray-50 group"
                  onClick={() => onRowClick && onRowClick(row)}
                >
                  {expandableRow && (
                    <td className="w-12 px-6 py-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedId(expandedId === row.id ? null : row.id);
                        }}
                        className="p-1 transition-colors rounded hover:bg-gray-200"
                      >
                        <ChevronDown
                          size={16}
                          className={`transition-transform ${
                            expandedId === row.id ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className="px-6 py-4">
                      {col.render
                        ? col.render(row[col.key], row)
                        : row[col.key]}
                    </td>
                  ))}
                  {rowActions && (
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {rowActions.map((action, i) => (
                          <button
                            key={i}
                            onClick={(e) => {
                              e.stopPropagation();
                              action.onClick(row);
                            }}
                            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                              action.variant === "danger"
                                ? "bg-red-50 text-red-600 hover:bg-red-100"
                                : action.variant === "success"
                                  ? "bg-green-50 text-green-600 hover:bg-green-100"
                                  : "bg-blue-50 text-blue-600 hover:bg-blue-100"
                            }`}
                          >
                            {action.label}
                          </button>
                        ))}
                      </div>
                    </td>
                  )}
                </tr>
                {expandableRow && expandedId === row.id && (
                  <tr className="bg-gray-50">
                    <td colSpan={columns.length + (rowActions ? 2 : 1)}>
                      <div className="px-6 py-4">
                        {expandableRow(row)}
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
