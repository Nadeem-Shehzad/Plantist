import geolib from 'geolib';

export const clusterUsersByLocation = (users, radiusKm = 25) => {
  const clusters = [];
  const usedIndexes = new Set();

  for (let i = 0; i < users.length; i++) {
    if (usedIndexes.has(i)) continue;

    const baseUser = users[i];
    const cluster = [baseUser];
    usedIndexes.add(i);

    for (let j = 0; j < users.length; j++) {
      if (usedIndexes.has(j)) continue;

      const userToCheck = users[j];
      const distance = geolib.getDistance(
        { latitude: baseUser.location.coordinates[1], longitude: baseUser.location.coordinates[0] },
        { latitude: userToCheck.location.coordinates[1], longitude: userToCheck.location.coordinates[0] }
      );

      if (distance / 1000 <= radiusKm) {
        cluster.push(userToCheck);
        usedIndexes.add(j);
      }
    }

    clusters.push(cluster);
  }

  return clusters;
};