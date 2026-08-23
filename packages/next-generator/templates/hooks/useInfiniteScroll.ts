"use client";

import { useCallback, useEffect, useState } from "react";

export type UseInfiniteScrollOptions = {
  onLoadMore: () => void;
  onLoadPrevious?: () => void;
  hasMore: boolean;
  hasPrevious?: boolean;
  isLoading: boolean;
  rootMargin?: string;
};

/**
 * IntersectionObserver-based infinite scroll for lists.
 *
 * Attach `setTriggerRef` to a sentinel at the **bottom** of the list.
 * When `onLoadPrevious` is provided, attach `setPreviousTriggerRef` to a
 * sentinel at the **top**.
 *
 * @param options.onLoadMore — called when the bottom sentinel intersects
 * @param options.onLoadPrevious — called when the top sentinel intersects
 * @param options.hasMore — whether more items exist below
 * @param options.hasPrevious — whether more items exist above (defaults to
 *   `true` when `onLoadPrevious` is set, otherwise `false`)
 * @param options.isLoading — skip observations while a fetch is in flight
 * @param options.rootMargin — observer root margin (default `"200px"`)
 */
export function useInfiniteScroll({
  onLoadMore,
  onLoadPrevious,
  hasMore,
  hasPrevious,
  isLoading,
  rootMargin = "200px",
}: UseInfiniteScrollOptions): {
  setTriggerRef: (node: HTMLDivElement | null) => void;
  setPreviousTriggerRef: (node: HTMLDivElement | null) => void;
} {
  const [triggerNode, setTriggerNode] = useState<HTMLDivElement | null>(null);
  const [previousNode, setPreviousNode] = useState<HTMLDivElement | null>(null);

  const canLoadPrevious = Boolean(onLoadPrevious) && (hasPrevious ?? true);

  const setTriggerRef = useCallback((node: HTMLDivElement | null) => {
    setTriggerNode(node);
  }, []);

  const setPreviousTriggerRef = useCallback((node: HTMLDivElement | null) => {
    setPreviousNode(node);
  }, []);

  useEffect(() => {
    if (!triggerNode || !hasMore || isLoading) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && hasMore && !isLoading) {
          onLoadMore();
        }
      },
      { rootMargin },
    );

    observer.observe(triggerNode);
    return () => observer.disconnect();
  }, [triggerNode, onLoadMore, hasMore, isLoading, rootMargin]);

  useEffect(() => {
    if (!previousNode || !onLoadPrevious || !canLoadPrevious || isLoading) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && canLoadPrevious && !isLoading) {
          onLoadPrevious();
        }
      },
      { rootMargin },
    );

    observer.observe(previousNode);
    return () => observer.disconnect();
  }, [previousNode, onLoadPrevious, canLoadPrevious, isLoading, rootMargin]);

  return { setTriggerRef, setPreviousTriggerRef };
}
