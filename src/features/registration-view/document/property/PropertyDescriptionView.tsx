"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import styles from "./PropertyDescriptionView.module.css";

export function PropertyDescriptionView({
  description,
}: {
  description: string;
}) {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const copied = copiedText === description;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(description);
      setCopiedText(description);
    } catch {
      setCopiedText(null);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.actions}>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={copied ? "コピーしました" : "不動産の表示をコピー"}
          title={copied ? "コピーしました" : "不動産の表示をコピー"}
          onClick={handleCopy}
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        </Button>
      </div>
      <pre className={styles.description}>{description}</pre>
    </div>
  );
}
