import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TableFrame } from "../../../../../../../registration-pdf-engine/property/section/frame/TableFrame";
import { RightSection } from "../../../../../../../registration-pdf-engine/property/section/right/RightSection";
import { SectionType } from "../../../../../../../registration-pdf-engine/property/section/SectionType";
import { RightRegistrationTable } from "./RightRegistrationTable";

describe("RightRegistrationTable", () => {
  it("乙区の主登記と付記登記を、下線と改行を保って表示する", () => {
    const section = new RightSection(
      "権利部（乙区）",
      SectionType.OTSU_RIGHT,
      new TableFrame([
        {
          rankNumber: "２",
          registrationPurpose: "抵当権設定",
          receipt: "令和７年１月１日↩第１号",
          rightHolderAndOtherMatters: "債権額 _１００万円_",
        },
        {
          rankNumber: "付記１号",
          registrationPurpose: "抵当権変更",
          receipt: "令和７年２月１日↩第２号",
          rightHolderAndOtherMatters: "債権額 １２０万円",
        },
      ]),
    );

    const html = renderToStaticMarkup(
      <RightRegistrationTable
        rightSection={section}
        selectedRow={null}
        setSelectedRow={() => {}}
      />,
    );

    expect(html).toContain("権　利　部（乙区）");
    expect(html).toContain("令和７年１月１日<br/>第１号");
    expect(html).toContain('<u class="deleteLine">１００万円</u>');
    expect(html).toContain("property-registration-table__value--no-border-bottom");
    expect(html).toContain("付記１号");
  });
});
