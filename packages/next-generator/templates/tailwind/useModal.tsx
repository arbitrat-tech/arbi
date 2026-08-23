"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useClickOutside } from "@/hooks/useClickOutside";
import { lockBodyScroll, unlockBodyScroll } from "@/lib/dom/body-scroll";
import { addUiBreadcrumb } from "@/lib/monitoring/report";

type ModalContextValue = {
  show: (content: ReactNode, timeoutMs?: number) => void;
  hide: () => void;
};

const ModalContext = createContext<ModalContextValue | null>(null);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<ReactNode | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const hide = useCallback(() => {
    setContent(null);
    unlockBodyScroll();
    addUiBreadcrumb("dismiss", "modal");
  }, []);

  const show = useCallback(
    (node: ReactNode, timeoutMs?: number) => {
      setContent(node);
      lockBodyScroll();
      addUiBreadcrumb("show", "modal");
      if (timeoutMs) {
        window.setTimeout(hide, timeoutMs);
      }
    },
    [hide],
  );

  useClickOutside(modalRef, hide);

  useEffect(() => {
    return () => {
      unlockBodyScroll();
    };
  }, [content]);

  return (
    <ModalContext.Provider value={{ show, hide }}>
      {children}
      {content ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          data-overlay-id="app-modal"
          role="dialog"
          aria-modal="true"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              hide();
            }
          }}
        >
          <div
            ref={modalRef}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl"
          >
            {content}
          </div>
        </div>
      ) : null}
    </ModalContext.Provider>
  );
}

export function useModal(): ModalContextValue {
  const ctx = useContext(ModalContext);
  if (!ctx) {
    throw new Error("useModal must be used within ModalProvider.");
  }
  return ctx;
}
