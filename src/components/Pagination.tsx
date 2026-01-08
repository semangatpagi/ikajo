
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination = ({ currentPage, totalPages, onPageChange }: PaginationProps) => {
  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      // If total pages is less than max visible, show all pages
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always include current page
      pages.push(currentPage);
      
      // Add pages before current page
      for (let i = 1; i <= 2; i++) {
        if (currentPage - i > 0) {
          pages.unshift(currentPage - i);
        }
      }
      
      // Add pages after current page
      for (let i = 1; i <= 2; i++) {
        if (currentPage + i <= totalPages) {
          pages.push(currentPage + i);
        }
      }
      
      // Add first page and ellipsis if needed
      if (!pages.includes(1)) {
        pages.unshift(1);
        if (!pages.includes(2)) {
          pages.splice(1, 0, -1); // -1 represents ellipsis
        }
      }
      
      // Add last page and ellipsis if needed
      if (!pages.includes(totalPages)) {
        pages.push(totalPages);
        if (!pages.includes(totalPages - 1)) {
          pages.splice(pages.length - 1, 0, -1); // -1 represents ellipsis
        }
      }
    }
    
    return pages;
  };

  return (
    <nav aria-label="Page navigation" className="flex justify-center mt-6">
      <ul className="inline-flex items-center -space-x-px">
        <li>
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`pagination-button flex items-center justify-center px-3 h-10 ml-0 leading-tight text-gray-500 bg-white border border-gray-300 rounded-l-lg ${
              currentPage === 1
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-gray-100 hover:text-gray-700"
            }`}
          >
            <span className="sr-only">Previous</span>
            <svg className="w-3 h-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </li>
        
        {getPageNumbers().map((page, index) => (
          <li key={index}>
            {page === -1 ? (
              <span className="pagination-button flex items-center justify-center px-4 h-10 leading-tight text-gray-500 bg-white border border-gray-300">
                ...
              </span>
            ) : (
              <button
                onClick={() => onPageChange(page)}
                className={`pagination-button flex items-center justify-center px-4 h-10 leading-tight ${
                  currentPage === page
                    ? "text-blue-600 border border-blue-300 bg-blue-50 hover:bg-blue-100 hover:text-blue-700"
                    : "text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700"
                }`}
              >
                {page}
              </button>
            )}
          </li>
        ))}
        
        <li>
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`pagination-button flex items-center justify-center px-3 h-10 leading-tight text-gray-500 bg-white border border-gray-300 rounded-r-lg ${
              currentPage === totalPages
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-gray-100 hover:text-gray-700"
            }`}
          >
            <span className="sr-only">Next</span>
            <svg className="w-3 h-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Pagination;
