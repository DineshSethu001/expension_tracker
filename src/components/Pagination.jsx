import React, { useEffect, useMemo, useState } from 'react'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa'

export function Pagination({ totalItems, itemsPerPage = 8, onPageChange }) {
  const [page, setPage] = useState(1)

  const totalPages = useMemo(() => Math.max(1, Math.ceil(totalItems / itemsPerPage)), [totalItems, itemsPerPage])

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  useEffect(() => {
    onPageChange(page)
  }, [page, onPageChange])

  const setPageSafe = (next) => {
    setPage((current) => {
      const updated = Math.min(Math.max(1, next), totalPages)
      return updated
    })
  }

  if (totalPages <= 1) return null

  return (
    <div className="pagination">
      <button type="button" onClick={() => setPageSafe(page - 1)} disabled={page <= 1}>
        <FaChevronLeft />
      </button>
      <span className="pagination-status">
        Page {page} / {totalPages}
      </span>
      <button type="button" onClick={() => setPageSafe(page + 1)} disabled={page >= totalPages}>
        <FaChevronRight />
      </button>
    </div>
  )
}
