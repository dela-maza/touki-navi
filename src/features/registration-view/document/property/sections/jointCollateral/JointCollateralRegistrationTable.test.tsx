import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FixFrame } from "../../../../../../../registration-pdf-engine/property/physical/frame/FixFrame";
import { TableFrame } from "../../../../../../../registration-pdf-engine/property/physical/frame/TableFrame";
import { JointCollateralSection } from "../../../../../../../registration-pdf-engine/property/physical/section/jointCollateral/JointCollateralSection";
import { JointCollateralRegistrationTable } from "./JointCollateralRegistrationTable";

describe("JointCollateralRegistrationTable", () => {
  it("複数の目録とセル内の改行・余白を表示する", () => {
    const section = (symbol: string) => new JointCollateralSection(
      "",
      new FixFrame("記号及び番号", symbol),
      new FixFrame("調製", "平成２５年３月１９日"),
      new TableFrame([{
        number: "１",
        securedRightDescription: "土地↩建物",
        rankNumber: "７",
        remarks: "[margin]",
      }]),
    );

    const html = renderToStaticMarkup(
      <JointCollateralRegistrationTable
        sections={[section("（あ）第１号"), section("（い）第２号")]}
      />,
    );

    expect(html.match(/<table/g)).toHaveLength(2);
    expect(html).toContain("（あ）第１号");
    expect(html).toContain("（い）第２号");
    expect(html).toContain("土地<br/>建物");
    expect(html).toContain("余白</span>");
    expect(html).not.toContain("data-registration-id");
  });
});
