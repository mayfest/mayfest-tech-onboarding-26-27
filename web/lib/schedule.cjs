/** @template {{stage: string}} T
 * @param {readonly T[]} shows
 * @param {string | null | undefined} stage
 * @returns {readonly T[]}
 */
function filterByStage(shows, stage) {
  const selected = stage?.trim().toLowerCase();
  if (!selected) return shows;
  return shows.filter((show) => show.stage.toLowerCase() === selected);
}
module.exports = { filterByStage };
