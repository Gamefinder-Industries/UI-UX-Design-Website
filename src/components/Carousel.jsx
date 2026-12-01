import { useEffect, useRef, useState } from 'react';

export default function Carousel({ children, itemCount, label }) {
  const row = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  function checkScroll() {
    const { scrollLeft, scrollWidth, clientWidth } = row.current;
    setCanScrollLeft(scrollLeft > 1);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 1);
  }

  // Recheck the arrows when the row resizes or filters change its length.
  useEffect(() => {
    checkScroll();
    const observer = new ResizeObserver(checkScroll);
    observer.observe(row.current);
    return () => observer.disconnect();
  }, [itemCount]);

  function scrollCards(direction) {
    const container = row.current;
    const [first, second] = container.children;
    if (!second) return;
    // Use the distance between cards so each click lands on a card edge.
    const step = second.offsetLeft - first.offsetLeft;
    const cardsPerPage = Math.max(1, Math.floor(container.clientWidth / step));

    container.scrollBy({
      left: direction * step * cardsPerPage,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  return (
    <div className="game-carousel">
      <div className="game-row" ref={row} tabIndex={0} onScroll={checkScroll} aria-label={label}>
        {children}
      </div>
      {canScrollLeft && (
        <button className="carousel-arrow carousel-left" type="button" aria-label="Scroll games left" onClick={() => scrollCards(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
        </button>
      )}
      {canScrollRight && (
        <button className="carousel-arrow carousel-right" type="button" aria-label="Scroll games right" onClick={() => scrollCards(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
        </button>
      )}
    </div>
  );
}
