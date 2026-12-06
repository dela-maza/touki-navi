import type { ReactNode } from "react";
import type { JurisdictionMatch } from "../../../jurisdiction/types";
import { RadioGroup, RadioGroupItem } from "../../components/ui/radio-group";
import "../registration-view/document/property/PropertyRegistrationTable.css";
import styles from "./JurisdictionResultsTable.module.css";

/** 原文の文字と改行、一致箇所だけを React 要素として表示する。 */
function renderCellHtml(html: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const spanStack: boolean[] = [];

  for (const [index, token] of (html.match(/<[^>]+>|[^<]+/g) ?? []).entries()) {
    if (/^<br\b[^>]*\/?\s*>$/i.test(token)) {
      parts.push(<br key={index} />);
    } else if (/^<span\b/i.test(token)) {
      spanStack.push(token === '<span class="hit">');
    } else if (/^<\/span\s*>$/i.test(token)) {
      spanStack.pop();
    } else if (!token.startsWith("<")) {
      const text = token
        .replaceAll("&nbsp;", "\u00a0")
        .replaceAll("&amp;", "&")
        .replaceAll("&lt;", "<")
        .replaceAll("&gt;", ">")
        .replaceAll("&quot;", '"');
      parts.push(
        spanStack.includes(true) ? (
          <span key={index} className={styles.hit}>
            {text}
          </span>
        ) : (
          text
        ),
      );
    }
  }

  return parts;
}

/** 検索結果を登記簿と同じ表の見た目で表示する。 */
export function JurisdictionResultsTable({
  matches,
  selectedIndex,
  onSelectIndex,
}: {
  matches: JurisdictionMatch[];
  selectedIndex: number | null;
  onSelectIndex: (index: number) => void;
}) {
  if (matches.length === 0) return <p>該当する管轄候補はありません。</p>;

  return (
    <div className="property-registration-table__wrap">
      <RadioGroup
        value={selectedIndex === null ? "" : String(selectedIndex)}
        onValueChange={(value) => onSelectIndex(Number(value))}
        aria-label="管轄法務局を選択"
      >
        <table
          className={`property-registration-table ${styles.table}`}
          aria-label="管轄法務局の候補"
        >
          <colgroup>
            <col className={styles.officeColumn} />
            <col />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">庁名</th>
              <th scope="col">不動産登記管轄区域</th>
              <th scope="col">商業・法人登記管轄区域</th>
            </tr>
          </thead>
          <tbody>
            {matches.map((match, index) => (
              <tr
                key={index}
                className={selectedIndex === index ? "property-registration-table__row--selected" : undefined}
                onClick={() => onSelectIndex(index)}
              >
                <td>
                  <div className={styles.officeSelection}>
                    <RadioGroupItem
                      value={String(index)}
                      aria-label={`${match.office}を選択`}
                      onClick={(event) => event.stopPropagation()}
                    />
                    <a
                      href={match.officeGuideMapLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {match.office}
                    </a>
                  </div>
                </td>
                <td>{renderCellHtml(match.highlightedPropertyHtml)}</td>
                <td>{renderCellHtml(match.corporateRaw)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </RadioGroup>
    </div>
  );
}
