import type { RegistrationMetadata } from "./RegistrationMetadata";
import { pickRegistrationMetadata } from "./pickRegistrationMetadata";

/*------------------------------------------------------------------------------------
 * 登記簿
 *------------------------------------------------------------------------------------*/
export abstract class Registration {
  // 登記情報の取得日時・閉鎖状態
  readonly metadata: RegistrationMetadata;

  // コンストラクター
  protected constructor(readonly rawPdfText: string) {
    this.metadata = pickRegistrationMetadata(rawPdfText);
  }
}
