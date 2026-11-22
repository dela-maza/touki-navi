import {describe, expect, it} from 'vitest'
import {pickRegistrationMetadata} from './pickRegistrationMetadata'

describe('pickRegistrationMetadata', () => {
    it('登記PDFの全角日時をそのまま取得する', () => {
        const text = '２０２５／０４／０２ ０９：０６ 現在の情報です。\n┏'

        expect(pickRegistrationMetadata(text)).toEqual({
            date: '２０２５／０４／０２',
            time: '０９：０６',
            isClosed: false,
        })
    })

    it('半角の日時は登記PDFの書式として受け付けない', () => {
        const text = '2025/04/02 09:06 現在の情報です。\n┏'

        expect(() => pickRegistrationMetadata(text))
            .toThrow('登記の情報取得日時を取得できません。')
    })
})
