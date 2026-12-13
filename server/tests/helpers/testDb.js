// Builds the URI of the test database from MONGO_URI.
// Tests delete everything in their database, so we refuse to continue
// unless the URI clearly uses "ticketing" and we can swap it for "ticketing_test".
export function getTestUri(uri) {
  if (!uri) {
    throw new Error('MONGO_URI is missing. Set it in server/.env before running tests.')
  }

  const testUri = uri.replace(/\/ticketing(?=\?|$)/, '/ticketing_test')

  if (testUri === uri) {
    throw new Error(
      'MONGO_URI must use the "ticketing" database (e.g. .../ticketing?...), ' +
        'otherwise the tests could wipe a real database.'
    )
  }

  return testUri
}
