const CONFIG = {
  API_BASE: 'https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets/evenements-publics-cibul',
  EVENTS_PER_PAGE: 12,
};
async function test() {
  let url = `${CONFIG.API_BASE}/records?limit=${CONFIG.EVENTS_PER_PAGE}&sort=-firstdate_begin&where=image is not null`;
  const response = await fetch(url);
  const data = await response.json();
  console.log(data.results[0].title_fr);
}
test();
