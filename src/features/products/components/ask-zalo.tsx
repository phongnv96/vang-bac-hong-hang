"use client";

import { useState } from "react";
import { BrandIcon } from "@/components/brand/brand-icon";
import { ZALO_URL } from "@/configs/contact";
import styles from "../products.module.css";

/** A Zalo link cannot carry a message. So the question is copied, and the customer pastes it into the chat. */
export function AskZalo({ question, path, children }: { question: string; path: string; children: string }) {
  const [copied, setCopied] = useState<{ message: string; done: boolean } | null>(null);

  function copy() {
    const message = `${question}, ${window.location.origin}${path}`;
    // No clipboard on plain http, and a browser may refuse. The link opens Zalo either way.
    (navigator.clipboard ? navigator.clipboard.writeText(message) : Promise.reject()).then(
      () => setCopied({ message, done: true }),
      () => setCopied({ message, done: false })
    );
  }

  return (
    <>
      <a href={ZALO_URL} target="_blank" rel="noopener noreferrer" className={styles.primary} onClick={copy}>
        <BrandIcon name="chat" />
        {children}
      </a>
      <p role="status" className={styles.copied}>
        {copied && (copied.done ? "Đã chép câu hỏi, bạn dán vào Zalo nhé." : `Bạn gửi tiệm câu này nhé: ${copied.message}`)}
      </p>
    </>
  );
}
