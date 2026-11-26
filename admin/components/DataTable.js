import { useState } from "react";
import { Pencil, Trash2, Search, ChevronLeft, ChevronRight, X, GripHorizontal } from "lucide-react";

export default function DataTable({ columns, data, onEdit, onDelete, onToggle, toggleField = "isActive", onReorder }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [draggedItemIndex, setDraggedItemIndex] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const itemsPerPage = 10;

  // Filter data based on search term
  const filteredData = data.filter((item) => {
    return Object.values(item).some(
      (val) => typeof val === "string" && val.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleDragStart = (e, index) => {
    setDraggedItemIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    if (onReorder && draggedItemIndex !== null && draggedItemIndex !== targetIndex) {
      onReorder(draggedItemIndex, targetIndex, paginatedData);
    }
    setDraggedItemIndex(null);
  };

  const handleConfirmedDelete = async () => {
    if (!deleteCandidate || !onDelete) return;
    setIsDeleting(true);
    try {
      await onDelete(deleteCandidate._id);
      setDeleteCandidate(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
    <div className="admin-table-shell flex flex-col">
      {/* Toolbar */}
      <div className="admin-table-toolbar">
        <div className="relative w-full sm:w-[280px]">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[var(--text-muted)]">
            <Search size={18} />
          </div>
          <input
            type="text"
            className="admin-input pl-10"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-[var(--text-muted)] hover:text-[var(--foreground)]"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <div>
          Showing {paginatedData.length} of {filteredData.length} entries
        </div>
      </div>

      {/* Table */}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              {!!onReorder && <th               className="w-10"></th>}
              {columns.map((col, index) => (
                <th
                  key={index}
                  className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold border-b border-[var(--border-color)]"
                >
                  {col.label}
                </th>
              ))}
              {(onEdit || onDelete) && (
                <th className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold text-right border-b border-[var(--border-color)]">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length > 0 ? (
              paginatedData.map((row, rowIndex) => (
                <tr
                  key={row._id || rowIndex}
                  className="transition-colors"
                  style={{
                    cursor: onReorder ? 'grab' : 'default',
                    opacity: draggedItemIndex === rowIndex ? 0.5 : 1
                  }}
                  draggable={!!onReorder}
                  onDragStart={(e) => handleDragStart(e, rowIndex)}
                  onDragOver={(e) => handleDragOver(e, rowIndex)}
                  onDrop={(e) => handleDrop(e, rowIndex)}
                >
                  {!!onReorder && (
                    <td className="text-center align-middle text-[var(--text-muted)]">
                      <GripHorizontal size={16} className="cursor-grab opacity-50 hover:opacity-100 mx-auto" />
                    </td>
                  )}
                  {columns.map((col, colIndex) => (
                    <td key={colIndex} className="text-sm align-middle">
                      {col.render ? col.render(row[col.key], row) : (
                        col.key === toggleField && onToggle ? (
                           row[col.key] ? "Yes" : "No"
                        ) : (
                          <div className="max-w-xs truncate" title={row[col.key]}>
                            {row[col.key]}
                          </div>
                        )
                      )}
                    </td>
                  ))}
                  {(onEdit || onDelete) && (
                    <td className="px-5 py-3.5 text-right align-middle">
                      <div className="flex items-center justify-end gap-1">
                        {onEdit && (
                          <button
                            onClick={() => onEdit(row)}
                            className="admin-row-action admin-row-action-edit"
                            title="Edit"
                            aria-label="Edit"
                          >
                            <Pencil size={16} />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            onClick={() => setDeleteCandidate(row)}
                            className="admin-row-action admin-row-action-delete"
                            title="Delete"
                            aria-label="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length + (onEdit || onDelete ? 1 : 0) + (onReorder ? 1 : 0)}
                  className="py-16 text-center"
                >
                  <div className="flex flex-col items-center justify-center text-[var(--text-muted)]">
                    <Search size={48} className="mb-4 opacity-20" />
                    <p className="text-lg font-medium">No results found</p>
                    {searchTerm && <p className="text-sm mt-1">Try adjusting your search query</p>}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="admin-pagination">
          <div className="text-sm text-[var(--text-muted)]">
            Showing page {currentPage} of {totalPages}
          </div>
          <div className="admin-pagination-controls">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="admin-page-button"
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>
            
            <div className="flex gap-1">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`admin-page-button ${
                    currentPage === i + 1 
                    ? 'admin-page-button-active'
                    : ''
                  }`}
                  aria-current={currentPage === i + 1 ? "page" : undefined}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="admin-page-button"
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
    {deleteCandidate && (
      <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDeleting) setDeleteCandidate(null);
      }}>
        <div className="admin-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-dialog-title">
          <div className="border-b border-[var(--border-color)] px-5 py-4">
            <h2 id="delete-dialog-title" className="text-[16px] font-semibold text-[var(--foreground)]">Delete item?</h2>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">This action cannot be undone.</p>
          </div>
          <div className="flex justify-end gap-2 px-5 py-4">
            <button type="button" className="admin-btn-ghost" disabled={isDeleting} onClick={() => setDeleteCandidate(null)}>Cancel</button>
            <button type="button" className="admin-btn-danger" disabled={isDeleting} onClick={handleConfirmedDelete}>
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
