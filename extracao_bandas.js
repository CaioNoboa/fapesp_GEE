/*
  Extração de bandas de um polígono:
    Este código extrai as bandas de todos os pixels de um polígono específico.
*/

// Áreas
var area_1 = ee.Geometry.Polygon(
  [
    [
      [-47.86142093020295, -21.119773250258437], [-47.86293072638944, -21.123397209872355], [-47.860978503688905, -21.124445140587184], [-47.8607076005784, -21.123994786349513], [-47.86057617233667, -21.123536924805887], [-47.86027730170379, -21.12313239971714], [-47.85998225871215, -21.12277961922432], [-47.85985024513756, -21.122507056198785], [-47.859815376420364, -21.122149270212734], [-47.8598047787336, -21.121745472439212], [-47.85969480816399, -21.12152779743278], [-47.859507053532944, -21.12128009789893], [-47.85936452670608, -21.121076399607183], [-47.859898286300044, -21.120781160833122], [-47.859617127985196, -21.120222719728453], [-47.86142093020295, -21.119773250258437]
    ]
  ]
);
var startDate_area_1 = '2022-07-23';
var endDate_area_1 = '2023-06-29';


// Variáveis
var area = area_1;
var startDate = startDate_area_1;
var endDate = endDate_area_1;
var filtroNuvem = 10;
var Sentinel2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED');

Map.centerObject(area, 16)

var borda = ee.Image().byte().paint({
  featureCollection: area,
  color: 1,
  width: 4
});
Map.addLayer(borda, { palette: ['red'] }, 'Borda do Polígono');

// Função para Mascarar Nuvens e Escalar Valores
function maskS2clouds(image) {
  var qa = image.select('QA60');

  // Bits 10 e 11 são nuvens e cirrus, respectivamente.
  var cloudBitMask = 1 << 10;
  var cirrusBitMask = 1 << 11;

  // Ambos os bits devem ser zero para indicar condições limpas.
  var mask = qa.bitwiseAnd(cloudBitMask).eq(0)
    .and(qa.bitwiseAnd(cirrusBitMask).eq(0));

  return image.updateMask(mask);
}

var image = ee.ImageCollection(Sentinel2)
  .filterBounds(area)
  .filterDate(startDate, endDate)
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', filtroNuvem))
  .map(maskS2clouds) // Dentro das imagens que restaram, "apaga" os pixels onde detectou nuvens ou cirrus. 


print("___________________________________");
print("image:");
print(image);
print("___________________________________");


// Mapear cada imagem e extrair pixels
var allSamples = image.map(function (img) {
  var date = img.date().format('YYYY-MM-dd');
  var bands = img.select(['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B8A', 'B9', 'B11', 'B12']);

  // Converter data para número
  var dateNumber = ee.Number.parse(
    date.slice(0, 4).cat(date.slice(5, 7)).cat(date.slice(8, 10))
  );

  // Adicionar banda de data
  var dateBand = ee.Image.constant(dateNumber).rename('date');
  bands = bands.addBands(dateBand);

  // Amostrar pixels
  return bands.sample({
    region: area,
    scale: 10,
    numPixels: null,
    geometries: true
  }).map(function (f) {
    return f.set('date', date);
  });
});

// Flatten a coleção de features
var allFeatures = allSamples.flatten();

print('Número total de pixels:', allFeatures.size());

// Exportar
Export.table.toDrive({
  collection: allFeatures,
  description: 'sentinel2_pixels_by_date',
  folder: 'GEE_Exports',
  fileFormat: 'CSV'
});