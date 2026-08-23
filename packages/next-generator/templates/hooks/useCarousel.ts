"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type UseCarouselOptions = {
  gap?: number;
  initialIndex?: number;
  loop?: boolean;
};

export function useCarousel({
  gap = 24,
  initialIndex = 0,
  loop = false,
}: UseCarouselOptions = {}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRef = useRef<HTMLElement | null>(null);
  const [index, setIndex] = useState(initialIndex);
  const [itemCount, setItemCount] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const getItemWidth = useCallback(() => {
    const container = containerRef.current;
    if (!container || container.children.length === 0) {
      return 0;
    }
    const firstChild = container.children[0] as HTMLElement;
    return firstChild.offsetWidth + gap;
  }, [gap]);

  const checkScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    setCanPrev(loop || container.scrollLeft > 1);
    if (container.scrollWidth <= container.clientWidth) {
      setCanNext(loop);
      return;
    }
    const maxScroll = container.scrollWidth - container.clientWidth;
    const atEnd = container.scrollLeft >= maxScroll - 2;
    setCanNext(loop || !atEnd);
  }, [loop]);

  const onScroll = useCallback(() => {
    const container = containerRef.current;
    const width = getItemWidth();
    if (!container) {
      return;
    }
    checkScroll();
    if (width > 0) {
      const nextIndex = Math.round(container.scrollLeft / width);
      setIndex(Math.max(0, Math.min(nextIndex, itemCount - 1)));
    }
  }, [checkScroll, getItemWidth, itemCount]);

  const scrollTo = useCallback(
    (targetIndex: number, smooth = true) => {
      const container = containerRef.current;
      const width = getItemWidth();
      if (!container || !width || itemCount === 0) {
        return;
      }
      let nextIndex = targetIndex;
      if (loop) {
        if (targetIndex < 0) {
          nextIndex = itemCount - 1;
        }
        if (targetIndex >= itemCount) {
          nextIndex = 0;
        }
      } else {
        nextIndex = Math.max(0, Math.min(targetIndex, itemCount - 1));
      }
      container.scrollTo({
        left: nextIndex * width,
        behavior: smooth ? "smooth" : "auto",
      });
      setIndex(nextIndex);
    },
    [getItemWidth, itemCount, loop],
  );

  const next = useCallback(() => {
    scrollTo(index + 1);
  }, [index, scrollTo]);

  const prev = useCallback(() => {
    scrollTo(index - 1);
  }, [index, scrollTo]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    let frameId = 0;
    const update = () => {
      setItemCount(container.children.length);
      checkScroll();
      frameId = requestAnimationFrame(checkScroll);
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(container, { childList: true, subtree: true });
    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(container);
    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      resizeObserver.disconnect();
    };
  }, [checkScroll]);

  useEffect(() => {
    scrollTo(initialIndex, false);
  }, [initialIndex, scrollTo]);

  return {
    containerRef,
    itemRef,
    index,
    itemCount,
    canPrev,
    canNext,
    next,
    prev,
    scrollTo,
    onScroll,
    isLooping: loop,
  };
}
