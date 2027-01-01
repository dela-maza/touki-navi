import { describe, expect, it } from "vitest";
import { ChunkElement } from "../chunk/ChunkElement";
import { chunkPurposeText, classifyPurposeChunks } from "../chunk/chunkPurposeText";

describe("取得順位の括弧を含む要素", () => {
  it("持分・取得順位・移転をそれぞれの範囲から読む", () => {
    const chunks = classifyPurposeChunks(
      chunkPurposeText(
        "甲持分（甲区順位２０番、３１番で登記した持分一部）移転",
      ),
    );
    const element = ChunkElement.fromChunks(chunks);

    expect(element.share?.holderName).toBe("甲");
    expect(element.rightType).toBe("所有権");
    expect(element.acquisition?.rankRefs.map((rank) => rank.originalText)).toEqual([
      "２０番",
      "３１番",
    ]);
    expect(element.acquisition?.scope.value).toBe("一部");
    expect(element.acquisition?.matchedChunks.map((chunk) => chunk.text)).toEqual(
      ["（", "甲区", "順位", "２０番", "、", "３１番", "で登記した", "持分", "一部", "）"],
    );
    expect(element.actionType).toBe("移転");
  });
});
