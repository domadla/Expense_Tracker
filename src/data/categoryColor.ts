const chartColors = ['#007c78', '#e69524', '#444799', '#de577a', '#42782f', '#59a6df', '#823c70', '#a99827']

export function categoryColor(index: number) {
  if (index < chartColors.length) return chartColors[index]
  // Step around the hue wheel by the golden angle to separate neighboring segments.
  const offset = index - chartColors.length
  const hue = (212 + offset * 137.507764) % 360
  return `hsl(${hue} 65% ${offset % 2 === 0 ? 36 : 56}%)`
}
