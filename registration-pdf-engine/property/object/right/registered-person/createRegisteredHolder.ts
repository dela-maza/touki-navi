import { parseRegisteredShare } from "../../../../../shared/share/parseRegisteredShare";
import { createPerson } from "./createPerson";
import { parseCompanyCorporateNumber } from "./pickCompanyCorporateNumber";
import { splitNameThenAddress } from "./splitNameAndAddress";
import { CorporateHolder, IndividualHolder, type RegisteredHolder } from "./RegisteredHolder";

/** 共有者一人分を切り出した原文。持分の物理改行と字下げも残す。 */
type SharedPersonText = {
  readonly addressRaw: string;
  readonly shareRaw: string;
  readonly nameRaw: string;
};

// 一人目の「持分…分の…」と、二人目以降の「…分の…」を区切りとして拾う。
// 分母・分子が「↩＋字下げ」で折り返されても、一つの持分として扱う。
const SHARE_PATTERN =
  /(?:^|↩)([ \u3000]*(?:持分)?[０-９]+(?:↩[ \u3000][０-９]+)*分(?:↩[ \u3000])?の(?:↩[ \u3000])?[０-９]+(?:↩[ \u3000][０-９]+)*)↩/g;

/** 共有者の値を「住所・持分・氏名」の組に分ける。確定できなければ null。 */
function splitSharedPersonTexts(value: string): SharedPersonText[] | null {
  // split は持分も残す。[住所①, 持分①, 氏名①＋住所②, 持分②, 氏名②] の並び。
  const parts = value.split(SHARE_PATTERN);
  if (
    parts.length < 3 ||
    parts.length % 2 !== 1 ||
    !parts[0].trim() ||
    !parts[1].trimStart().startsWith("持分")
  )
    return null;

  const persons: SharedPersonText[] = [];
  let addressRaw = parts[0];

  for (let index = 1; index < parts.length; index += 2) {
    const shareRaw = parts[index];
    const afterShare = parts[index + 1];
    if (!shareRaw.trim() || !afterShare.trim()) return null;

    if (index < parts.length - 2) {
      // 次の持分がある場合、間の文字列は「氏名①↩住所②」。
      const split = splitNameThenAddress(afterShare);
      if (split === null) return null;
      persons.push({ addressRaw, shareRaw, nameRaw: split.nameRaw });
      addressRaw = split.addressRaw;
    } else {
      persons.push({ addressRaw, shareRaw, nameRaw: afterShare });
    }
  }

  return persons;
}

/** 一人分の原文から個人・法人と、その登記に記載された持分を作る。 */
function createSharedHolder(raw: SharedPersonText): RegisteredHolder | null {
  const corporateNumber = separateCompanyCorporateNumber(raw.nameRaw);
  if (corporateNumber === null) return null;
  const person = createPerson({
    addressRaw: raw.addressRaw,
    nameRaw: corporateNumber.personText,
  });
  const share = parseRegisteredShare(raw.shareRaw);
  if (person === null || share === null) return null;
  if (person.kind === "corporate") {
    return new CorporateHolder(
      { ...person, companyCorporateNumber: corporateNumber.number },
      share,
    );
  }
  return corporateNumber.number === null
    ? new IndividualHolder(person, share)
    : null;
}

/** 一人分の名称に続く会社法人等番号を切り離す。番号が不正なら null。 */
function separateCompanyCorporateNumber(valueText: string): {
  personText: string;
  number: string | null;
} | null {
  const match = valueText.match(/↩[ \u3000]*会社法人等番号[ \u3000]+([０-９－ \u3000↩\r\n]+)$/);
  if (!match || match.index === undefined) {
    return valueText.includes("会社法人等番号")
      ? null
      : { personText: valueText, number: null };
  }

  const number = parseCompanyCorporateNumber(match[1]);
  return number === null
    ? null
    : { personText: valueText.slice(0, match.index), number };
}

/** 末尾の「（取扱店 …）」を、氏名・住所を分割する前に切り出す。 */
function separateHandlingBranch(valueText: string): {
  personText: string;
  handlingBranch: string | null;
} {
  const match = valueText.match(/↩[ \u3000]*（取扱店[ \u3000]*([^）]+)）$/);
  if (!match || match.index === undefined) {
    return { personText: valueText, handlingBranch: null };
  }

  return {
    personText: valueText.slice(0, match.index),
    handlingBranch: match[1].trim(),
  };
}

/** 所有者・共有者の事項欄の値から、登記名義人を一人ずつ作る。 */
export function createRegisteredHolder(
  valueText: string
): RegisteredHolder[] | null {
  const separatedBranch = separateHandlingBranch(valueText);
  const personText = separatedBranch.personText;
  const { handlingBranch } = separatedBranch;

  if (!personText.includes("分の")) {
    const separatedNumber = separateCompanyCorporateNumber(personText);
    if (separatedNumber === null) return null;
    const person = createPerson(separatedNumber.personText);
    if (person === null) return null;
    if (person.kind === "corporate") {
      return [
        new CorporateHolder(
          { ...person, companyCorporateNumber: separatedNumber.number },
          null,
          handlingBranch,
        ),
      ];
    }

    // 法人の付記情報があるのに個人と判定した場合は採用しない。
    return handlingBranch === null && separatedNumber.number === null
      ? [new IndividualHolder(person, null)]
      : null;
  }

  // 共有者に取扱店が付く書式は、氏名との対応をまだ判定できない。
  if (handlingBranch !== null) return null;
  const rawPersons = splitSharedPersonTexts(personText);
  if (rawPersons === null) return null;

  const holders = rawPersons.map(createSharedHolder);
  return holders.every((holder): holder is RegisteredHolder => holder !== null)
    ? holders
    : null;
}
