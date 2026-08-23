"use client";

import { useEffect, type RefObject } from "react";

export function useClickOutside(
  refs: Array<RefObject<HTMLElement | null>> | RefObject<HTMLElement | null>,
  handler: () => void,
): void {
  useEffect(() => {
    const refList = Array.isArray(refs) ? refs : [refs];

    function handleClick(event: MouseEvent | TouchEvent): void {
      const isOutside = refList.every(
        (ref) => ref.current && !ref.current.contains(event.target as Node),
      );
      if (isOutside) {
        handler();
      }
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("touchstart", handleClick);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("touchstart", handleClick);
    };
  }, [refs, handler]);
}
