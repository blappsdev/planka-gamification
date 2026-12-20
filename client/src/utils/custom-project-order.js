// A user's custom project order is a list of project ids. Projects missing from
// it (new ones, or ones shared later) come after, keeping their default order.
export const sortIdsByCustomOrder = (ids, customOrder) => {
  if (!customOrder || customOrder.length === 0) {
    return ids;
  }

  const indexById = new Map(customOrder.map((id, index) => [id, index]));

  return ids
    .map((id, index) => ({
      id,
      position: indexById.has(id) ? indexById.get(id) : customOrder.length + index,
    }))
    .sort((a, b) => a.position - b.position)
    .map(({ id }) => id);
};

// Drag and drop reorders only the projects on screen (one group, or the ones
// matching a search). Put them back into the slots they held in the full list,
// so every other project keeps its place.
export const mergeReorderedIds = (allIds, reorderedIds) => {
  const reorderedIdsSet = new Set(reorderedIds);
  let nextIndex = 0;

  return allIds.map((id) => {
    if (!reorderedIdsSet.has(id)) {
      return id;
    }

    const nextId = reorderedIds[nextIndex];
    nextIndex += 1;

    return nextId;
  });
};
