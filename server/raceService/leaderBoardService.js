export function buildLeaderboardSession(session) {
  if (!session) return null;

  return {
    ...session,
    drivers: sortLeaderboardDrivers(session.drivers),
  };
}


 function sortLeaderboardDrivers(drivers = []) {
  return [...drivers].sort((a, b) => {
    const aHasLap = a.bestLapTime !== null;
    const bHasLap = b.bestLapTime !== null;

    if (aHasLap && bHasLap) {
      if (a.bestLapTime !== b.bestLapTime) {
        return a.bestLapTime - b.bestLapTime;
      }
      return a.carNumber - b.carNumber;
    }

    if (aHasLap) return -1;
    if (bHasLap) return 1;

    return a.carNumber - b.carNumber;
  });
}