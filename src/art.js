function art(i, large = false) {
  let f = large ? 'heroArt' : '',
    p = 'pattern' + i + (large ? 'a' : 'b'),
    pack = large
      ? ['back', 'A♠', 'J♥']
      : [
          ['back', 'A♠', 'J♥'],
          ['K♣', 'A♦', 'Q♠'],
          ['7♥', '8♥', '9♥'],
          ['back', 'K♠', 'Q♦'],
          ['J♣', 'K♦', 'A♠'],
          ['10♦', 'J♦', 'Q♦'],
          ['Q♠', 'A♥', 'K♥'],
          ['9♠', 'K♠', 'A♠'],
          ['8♣', 'Q♦', 'A♥'],
          ['A♥', '7♣', 'J♠'],
          ['J♦', 'J♥', 'A♥'],
        ][i] || [
          ranks[(i + 4) % 13] + suits[i % 4],
          i === 22 ? 'back' : ranks[(i + 5) % 13] + suits[(i + 2) % 4],
          ['A', 'K', 'Q', '7', 'J'][i % 5] + suits[(i + 1) % 4],
        ]
  let out =
    '<svg class="' +
    f +
    '" aria-hidden="true" viewBox="0 0 550 320" style="overflow:hidden"><defs><pattern id="' +
    p +
    '" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M6 0L12 6L6 12L0 6Z" stroke="#d4b477" fill="none" stroke-width=".8"/><circle cx="6" cy="6" r="1.7" fill="#edcd8d"/></pattern></defs>'
  if (large)
    out +=
      '<g stroke="#f1d395" fill="none" opacity=".34"><circle cx="279" cy="179" r="222"/><circle cx="279" cy="179" r="232" stroke-dasharray="1 6" stroke-width="6"/><circle cx="279" cy="179" r="241"/>' +
      arr(36)
        .map((j) => '<path transform="rotate(' + j * 10 + ' 279 179)" d="M279 -61v-16"/>')
        .join('') +
      '</g>'
  out +=
    '<g transform="translate(275 ' +
    (large ? 179 : 200) +
    ') scale(' +
    (large ? 1.04 : 1.09) +
    ')">'
  pack.forEach((t, j) => {
    let col = '♥♦'.includes(t.slice(-1)) ? '#b63438' : '#122b35',
      v = t.slice(0, -1),
      z = t.slice(-1)
    out +=
      '<g transform="translate(' +
      (j - 1) * 100 +
      ' ' +
      (j === 1 ? -17 : 15) +
      ') rotate(' +
      ((j - 1) * 22 - 4) +
      ')"><rect x="-83" y="-117" width="178" height="251" rx="13" fill="#0a1018" opacity=".3"/><rect x="-88" y="-125" width="176" height="250" rx="12" fill="#fff7df" stroke="#e4d0a5" stroke-width="2"/>'
    if (t === 'back')
      out +=
        '<rect x="-81" y="-118" width="162" height="236" rx="7" fill="#19394b"/><rect x="-75" y="-112" width="150" height="224" rx="4" fill="url(#' +
        p +
        ')" stroke="#edcf96"/><circle r="48" fill="#163044" stroke="#ecd199" stroke-width="4"/><text text-anchor="middle" y="22" font-size="66" fill="#dabc7f">✥</text>'
    else {
      out +=
        '<g fill="' +
        col +
        '" text-anchor="middle" font-family="Georgia,serif">' +
        [0, 180]
          .map(
            (r) =>
              '<g transform="rotate(' +
              r +
              ')"><text x="-65" y="-89" font-size="32">' +
              v +
              '</text><text x="-65" y="-59" font-size="31">' +
              z +
              '</text></g>',
          )
          .join('')
      if ('JQK'.includes(v)) {
        out +=
          '<rect x="-46" y="-104" width="92" height="208" fill="#163849" stroke="#c7994c" stroke-width="3"/>'
        for (let r of [0, 180])
          out +=
            '<g transform="rotate(' +
            r +
            ')"><path d="M-44 0V-28L0 -56L44 -24V0Z" fill="#ba3636"/><path d="M-44 0L21 -41L37 -30L-6 0Z" fill="#e6b555"/><path d="M-44 -32L44 0H18L-44 -18Z" fill="url(#' +
            p +
            ')"/><path d="M-24 -71Q-30 -40 -10 -33L7 -37L16 -49V-56L25 -57L12 -79Z" fill="#ffe7b9" stroke="#241f24" stroke-width="2"/><path d="M-26 -74Q-40 -63 -31 -38L-12 -43L-12 -73M-5 -65H8L3 -62M4 -51L16 -52" fill="#131f26" stroke="#181f2b" stroke-width="2"/><path d="M-25 -74L-34 -97L-15 -86L-4 -100L6 -86L22 -96L16 -74Z" fill="#f3c568" stroke="#9f6026" stroke-width="2"/><path d="M-25 -79H15" stroke="#ba3437" stroke-width="4"/><text x="32" y="-73" font-size="24" fill="#f6ce7e">' +
            z +
            '</text></g>'
      } else if (v === 'A')
        out +=
          '<circle r="54" fill="none" stroke="#c7a160" stroke-width="3" stroke-dasharray="2 4"/><text y="36" font-size="117">' +
          z +
          '</text><text y="80" fill="#a57b39" font-size="20">✦</text>'
      else
        for (let a = 0; a < Number(v); a++)
          out +=
            '<text x="' +
            (a === Number(v) - 1 && a % 2 === 0 ? 0 : a % 2 === 0 ? -29 : 29) +
            '" y="' +
            (a === Number(v) - 1 && a % 2 === 0
              ? 14
              : -66 + (Math.floor(a / 2) * 160) / Math.max(1, Math.floor(Number(v) / 2) - 1)) +
            '" font-size="39">' +
            z +
            '</text>'
      out += '</g>'
    }
    out += '</g>'
  })
  return out + '</g></svg>'
}

// Keep repeated card vectors out of the live page tree. One image per cover.
const coverUrls = new Map()
function cover(i) {
  if (!coverUrls.has(i)) {
    const svg = art(i).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
    coverUrls.set(i, 'data:image/svg+xml,' + encodeURIComponent(svg))
  }
  return '<img decoding="async" loading="lazy" src="' + coverUrls.get(i) + '" alt="">'
}
