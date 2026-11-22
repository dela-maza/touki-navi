import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { renderArea } from './renderArea'

test('旧地積の記号を数字とは別の列に描画する', () => {
    const html = renderToStaticMarkup(renderArea('旧_８３_．_５４_'))

    expect(html).toContain('class="areaPrefix"><span class="areaOldMark">旧</span>')
    expect(html).toContain('class="areaInteger"><u class="deleteLine">８３</u>')
    expect(html).toContain('class="areaDecimal"><u class="deleteLine">５４</u>')
})
