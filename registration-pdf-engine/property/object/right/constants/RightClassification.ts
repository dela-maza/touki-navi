import { RightType } from './RightType'

/** 物権に該当する権利の種類。 */
export type RealRightType =
  | typeof RightType.OWNERSHIP
  | typeof RightType.SUPERFICIES
  | typeof RightType.EMPHYTEUSIS
  | typeof RightType.EASEMENT
  | typeof RightType.PRIORITY_LIEN
  | typeof RightType.PLEDGE
  | typeof RightType.MORTGAGE
  | typeof RightType.REVOLVING_MORTGAGE
  | typeof RightType.QUARRYING

/** 債権に該当する権利の種類。 */
export type ClaimRightType =
  | typeof RightType.LEASE
  | typeof RightType.SPOUSAL_RESIDENCE

/** 担保権に該当する権利の種類。 */
export type SecurityRightType =
  | typeof RightType.PRIORITY_LIEN
  | typeof RightType.PLEDGE
  | typeof RightType.MORTGAGE
  | typeof RightType.REVOLVING_MORTGAGE

/** 使用収益を目的とする権利の種類。賃借権などの債権も含む。 */
export type UseRightType =
  | typeof RightType.SUPERFICIES
  | typeof RightType.EMPHYTEUSIS
  | typeof RightType.EASEMENT
  | typeof RightType.LEASE
  | typeof RightType.SPOUSAL_RESIDENCE
  | typeof RightType.QUARRYING
