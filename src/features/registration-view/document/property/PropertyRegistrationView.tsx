"use client";

import { useState } from "react";
import type { PropertyPdfAnalysis } from "../../../../../registration-pdf-engine";
import { createRightRegistration } from "../../../../../registration-pdf-engine/property/object/right/registration/createRightRegistration";
import { BuildingTitleSection } from "../../../../../registration-pdf-engine/property/physical/section/title/building/BuildingTitleSection";
import { LandTitleSection } from "../../../../../registration-pdf-engine/property/physical/section/title/land/LandTitleSection";
import { WholeBuildingTitleSection } from "../../../../../registration-pdf-engine/property/physical/section/title/wholeBuilding/WholeBuildingTitleSection";
import { JurisdictionView } from "../../../jurisdiction/JurisdictionView";
import type { SelectedRightRow } from "../../SelectedRightRow";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PropertyDescriptionView } from "./PropertyDescriptionView";
import { PropertyTitleView } from "./sections/title/PropertyTitleView";
import { RightRegistrationTable } from "./sections/right/RightRegistrationTable";
import { JointCollateralRegistrationTable } from "./sections/jointCollateral/JointCollateralRegistrationTable";
import "./PropertyRegistrationTable.css";
import styles from "./PropertyRegistrationView.module.css";

export function PropertyRegistrationView({
  analysis,
  selectedRow,
  setSelectedRow,
}: {
  analysis: PropertyPdfAnalysis | null;
  selectedRow: SelectedRightRow | null;
  setSelectedRow: (selectedRow: SelectedRightRow) => void;
}) {
  const { registration, description } = analysis ?? {
    registration: null,
    description: "",
  };
  const [activeTab, setActiveTab] = useState(
    analysis === null ? "jurisdiction" : "title", // 解析がない場合は、管轄法務局の検索タブを開く
  );
  const [applicationMode, setApplicationMode] = useState(false);
  const locationSection = registration?.titleSections.find(
    (section) =>
      section instanceof LandTitleSection ||
      section instanceof BuildingTitleSection ||
      section instanceof WholeBuildingTitleSection,
  );
  const address = locationSection?.location.current ?? "";

  return (
    <Tabs
      value={activeTab}
      onValueChange={setActiveTab}
      className={styles.document}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* 元の線型に戻す場合: variant="line" */}
        <TabsList variant="segmented" aria-label="登記内容の表示切替">
          {registration !== null && (
            <>
              <TabsTrigger value="title">表題部</TabsTrigger>
              <TabsTrigger value="kou">権利部甲</TabsTrigger>
              <TabsTrigger value="otsu">権利部乙</TabsTrigger>
              {registration.jointCollateralSections.length > 0 && (
                <TabsTrigger value="jointCollateral">共同担保目録</TabsTrigger>
              )}
              <TabsTrigger value="description">不動産の表示</TabsTrigger>
            </>
          )}
          <TabsTrigger value="jurisdiction">管轄法務局</TabsTrigger>
        </TabsList>
        {registration !== null && (
          <div className="flex items-center gap-2">
            <label htmlFor="application-mode" className="text-sm">
              申請書作成モード
            </label>
            <Switch
              id="application-mode"
              checked={applicationMode}
              onCheckedChange={setApplicationMode}
            />
          </div>
        )}
      </div>

      {registration !== null && (
        <>
          <TabsContent value="title" className={styles.content}>
            <PropertyTitleView registration={registration} />
          </TabsContent>
          <TabsContent value="kou" className={styles.content}>
            {registration.kouSection === null ? (
              <p>甲区の登記はありません。</p>
            ) : (
              <RightRegistrationTable
                rightSection={registration.kouSection}
                rightRegistrationRow={createRightRegistration(
                  registration.kouSection,
                )}
                selectedRow={selectedRow}
                setSelectedRow={setSelectedRow}
              />
            )}
          </TabsContent>
          <TabsContent value="otsu" className={styles.content}>
            {registration.otsuSection === null ? (
              <p>乙区の登記はありません。</p>
            ) : (
              <RightRegistrationTable
                rightSection={registration.otsuSection}
                rightRegistrationRow={createRightRegistration(
                  registration.otsuSection,
                )}
                selectedRow={selectedRow}
                setSelectedRow={setSelectedRow}
              />
            )}
          </TabsContent>
          {registration.jointCollateralSections.length > 0 && (
            <TabsContent value="jointCollateral" className={styles.content}>
              <JointCollateralRegistrationTable
                sections={registration.jointCollateralSections}
              />
            </TabsContent>
          )}
          <TabsContent value="description" className={styles.content}>
            <PropertyDescriptionView description={description} />
          </TabsContent>
        </>
      )}
      <TabsContent value="jurisdiction" className={styles.content} keepMounted>
        <JurisdictionView
          initialAddress={address}
          autoFocus={analysis === null}
        />
      </TabsContent>
    </Tabs>
  );
}
