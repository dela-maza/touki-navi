import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TableFrame } from "../../../../../../../registration-pdf-engine/property/physical/frame/TableFrame";
import { RightSection } from "../../../../../../../registration-pdf-engine/property/physical/section/right/RightSection";
import { createRightTableRow } from "../../../../../../../registration-pdf-engine/property/physical/section/right/RightTableRow";
import { SectionType } from "../../../../../../../registration-pdf-engine/property/physical/section/SectionType";
import { createRightRegistration } from "../../../../../../../registration-pdf-engine/property/object/right/registration/createRightRegistration";
import { RightRegistrationTable } from "./RightRegistrationTable";

describe("RightRegistrationTable", () => {
  it("乙区の主登記と付記登記を、下線と改行を保って表示する", () => {
    const section = new RightSection(
      "権利部（乙区）",
      SectionType.OTSU_RIGHT,
      new TableFrame([
        createRightTableRow([
          "２",
          "抵当権設定",
          "令和７年１月１日↩第１号",
          "債権額 _１００万円_",
        ]),
        createRightTableRow([
          "付記１号",
          "抵当権変更",
          "令和７年２月１日↩第２号",
          "債権額 １２０万円",
        ]),
      ]),
    );

    const html = renderToStaticMarkup(
      <RightRegistrationTable
        rightSection={section}
        rightRegistrationRow={createRightRegistration(section)}
        selectedRow={null}
        setSelectedRow={() => {}}
      />,
    );

    expect(html).toContain("権　利　部（乙区）");
    expect(html).toContain("令和７年１月１日<br/>第１号");
    expect(html).toContain('<u class="deleteLine">１００万円</u>');
    expect(html).toContain(
      "property-registration-table__value--no-border-bottom",
    );
    expect(html).toContain("付記１号");
    expect(html).toContain('data-registration-id="0"');
    expect(html).toContain('data-registration-id="1"');
  });

  it("余白行を挟んでも後続の登記行に正しい ID を付ける", () => {
    const section = new RightSection(
      "",
      SectionType.KOU_RIGHT,
      new TableFrame([
        createRightTableRow([
          "１",
          "所有権移転",
          "令和７年１月１日↩第１号",
          "原因　売買",
        ]),
        createRightTableRow(["", "[margin]", "[margin]", "移記の注記"]),
        createRightTableRow([
          "２",
          "所有権移転",
          "令和７年１月２日↩第２号",
          "原因　売買",
        ]),
      ]),
    );
    const html = renderToStaticMarkup(
      <RightRegistrationTable
        rightSection={section}
        rightRegistrationRow={createRightRegistration(section)}
        selectedRow={null}
        setSelectedRow={() => {}}
      />,
    );
    expect(html.match(/data-registration-id="[0-9]+"/g)).toEqual([
      'data-registration-id="0"',
      'data-registration-id="1"',
    ]);
  });
});
