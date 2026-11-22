import { ChevronDown } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import styles from "./TextView.module.css";

type TextViewProps = {
  title: string;
  text: string;
  defaultOpen?: boolean;
};

export function TextView({
  title,
  text,
  defaultOpen = true,
}: TextViewProps) {
  return (
    <Collapsible defaultOpen={defaultOpen} className={styles.textView}>
      <CollapsibleTrigger className={styles.trigger}>
        <span>{title}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </CollapsibleTrigger>
      <CollapsibleContent className={styles.content}>
        <pre className={styles.text}>{text}</pre>
      </CollapsibleContent>
    </Collapsible>
  );
}
