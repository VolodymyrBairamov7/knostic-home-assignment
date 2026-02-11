import React, { useMemo } from "react";

type P = {
  pages: number;
  page: number;
  onChange: (newPage: number) => void;
};

const Pagination: React.FC<P> = ({ pages, page, onChange }) => {
  const pageNumbers = useMemo(() => {
    const delta = 2;
    const range: (number | string)[] = [];

    for (let i = 1; i <= pages; i++) {
      if (
        i === 1 ||
        i === pages ||
        (i >= page - delta && i <= page + delta)
      ) {
        range.push(i);
      } else if (
        range[range.length - 1] !== "..."
      ) {
        range.push("...");
      }
    }

    return range;
  }, [pages, page]);

  if (pages <= 1) return null;

  return (
    <nav className="pagination-container">
      <button
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className="default"
      >
        ← Prev
      </button>

      {pageNumbers.map((item, index) =>
        item === "..." ? (
          <span key={index} className="pagination-dots">
            ...
          </span>
        ) : (
          <button
            key={item}
            onClick={() => onChange(Number(item))}
            className={page === item ? "" : "default"}
          >
            {item}
          </button>
        )
      )}

      <button
        disabled={page === pages}
        onClick={() => onChange(page + 1)}
        className="default"
      >
        Next →
      </button>
    </nav>
  );
};

export default Pagination;
