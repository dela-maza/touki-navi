export const OWNERSHIP_PATTERN = /^所有権(?<scope>一部)?(?<action>移転)$/
export const SHARE_PATTERN =
  /^(?<targetsText>.+?)持分(?<scope>全部|一部)?(?:（(?<rankSpecifierText>.+?)）)?(?<action>移転)$/

export const HOLDER_CHANGE_PATTERN = /^([０-９]+)番(?:所有権)?登記名義人.+$/

export const RANK_SPECIFIER_PATTERN =
  /^(?<section>甲区|乙区)?順位(?<numbers>[０-９]+番(?:、[０-９]+番)*)で登記した持分(?<scope>一部)?$/
