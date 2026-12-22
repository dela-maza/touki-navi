"use client";

import { useEffect, useMemo, useState } from "react";
import {
  analyzePropertyPdf,
  type PropertyPdfAnalysis,
} from "../../../registration-pdf-engine";
import { createRightRegistration } from "../../../registration-pdf-engine/property/object/right/registration/createRightRegistration";
import { SectionType } from "../../../registration-pdf-engine/property/physical/section/SectionType";
import { PropertyRegistrationView } from "./document/property/PropertyRegistrationView";
import { RegistrationInspector } from "./inspector/RegistrationInspector";
import { RegistrationProperties } from "./properties/RegistrationProperties";
import type { SelectedRightRow } from "./SelectedRightRow";
import type { WorkspaceView } from "./WorkspaceViewSwitcher";
import styles from "./RegistrationWorkspace.module.css";

type AnalysisState =
  | { status: "loading" }
  | { status: "ready"; analysis: PropertyPdfAnalysis }
  | { status: "error"; message: string };

export function RegistrationWorkspace({
  file,
  view,
}: {
  file: File | null;
  view: WorkspaceView;
}) {
  const [state, setState] = useState<AnalysisState>({ status: "loading" });
  // 選択されている権利部の行を保持する状態
  const [selectedRow, setSelectedRow] = useState<SelectedRightRow | null>(null);

  useEffect(() => {
    if (file === null) return;

    //     解析完了が先
    //   → .then() は cancelled === false を見る
    //   → 結果を表示する
    //   → 後で片付け関数が呼ばれる

    // ファイル切り替えが先
    //   → 片付け関数が cancelled = true にする
    //   → 後で .then() が動く
    //   → 古い結果は表示しない
    let cancelled = false;

    analyzePropertyPdf(file)
      .then((analysis) => {
        if (!cancelled) setState({ status: "ready", analysis });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: "error",
            message:
              error instanceof Error ? error.message : "解析に失敗しました。",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [file]);

  const analysis =
    file !== null && state.status === "ready" ? state.analysis : null;
  const kouSection = analysis?.registration.kouSection ?? null;
  const otsuSection = analysis?.registration.otsuSection ?? null;
  const kouRegistration = useMemo(
    () => (kouSection === null ? null : createRightRegistration(kouSection)),
    [kouSection],
  );
  const otsuRegistration = useMemo(
    () => (otsuSection === null ? null : createRightRegistration(otsuSection)),
    [otsuSection],
  );

  const selectedRegistration =
    selectedRow?.sectionType === SectionType.KOU_RIGHT
      ? kouRegistration
      : otsuRegistration;
  const currentSelection =
    selectedRow !== null &&
    selectedRegistration?.getItemById(selectedRow.row.id) === selectedRow.row
      ? selectedRow
      : null;

  // 選択行の名義人を解決する。権利モデルや所属先がなければ undefined。
  const validValue = useMemo(() => {
    if (currentSelection === null || selectedRegistration === null) {
      return undefined;
    }

    const { model } = currentSelection.row;
    if (model?.kind !== "right" || model.value.registeredHolders.length === 0) {
      return undefined;
    }

    try {
      return {
        holders: selectedRegistration.getValidHolders(currentSelection.row.id),
      };
    } catch (error: unknown) {
      return {
        error:
          error instanceof Error
            ? error.message
            : "名義人の解決に失敗しました。",
      };
    }
  }, [currentSelection, selectedRegistration]);

  return (
    <div className={styles.panels}>
      <section
        className={styles.panel}
        aria-label={view === "document" ? "登記簿" : "解析内容"}
      >
        {file !== null && state.status === "loading" && <div>解析中...</div>}
        {file !== null && state.status === "error" && (
          <div>{state.message}</div>
        )}
        {file !== null && state.status === "ready" && view === "inspector" && (
          <RegistrationInspector analysis={state.analysis} />
        )}
        {(file === null ||
          (state.status === "ready" && view === "document")) && (
          <PropertyRegistrationView
            analysis={analysis}
            kouRegistration={kouRegistration}
            otsuRegistration={otsuRegistration}
            selectedRow={currentSelection}
            setSelectedRow={setSelectedRow}
          />
        )}
      </section>
      <section className={styles.panel} aria-label="プロパティ">
        <RegistrationProperties
          selectedRow={currentSelection}
          validValue={validValue}
        />
      </section>
    </div>
  );
}
