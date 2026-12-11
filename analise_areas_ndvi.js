/*
  Análise de NDVI de um polígono:
*/


var Sentinel2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED');

var area_1 = [
  [-47.86142093020295, -21.119773250258437], [-47.86293072638944, -21.123397209872355], [-47.860978503688905, -21.124445140587184], [-47.8607076005784, -21.123994786349513], [-47.86057617233667, -21.123536924805887], [-47.86027730170379, -21.12313239971714], [-47.85998225871215, -21.12277961922432], [-47.85985024513756, -21.122507056198785], [-47.859815376420364, -21.122149270212734], [-47.8598047787336, -21.121745472439212], [-47.85969480816399, -21.12152779743278], [-47.859507053532944, -21.12128009789893], [-47.85936452670608, -21.121076399607183], [-47.859898286300044, -21.120781160833122], [-47.859617127985196, -21.120222719728453], [-47.86142093020295, -21.119773250258437]
];

var areas = [
  'Área 1',
];

// Variáveis
var dataInicial = '06-07-2021';
var dataFinal = '25-08-2026';
var textoTitulo = ui.Label({ value: 'Linha do Tempo de Cobertura Vegetal', style: { fontSize: '20px', color: '484848', fontWeight: 'bold' } });
var parametrosBusca = ui.Label({ value: 'Parâmetros de busca', style: { fontSize: '16px', color: '484848', fontWeight: 'bold' } });
var textoCidade = ui.Label('Ribeirão Preto');
var textoInformacoesSelecaoSetor = ui.Label('Selecione a area a ser analisado:');
var seletorSetor = ui.Select({ items: areas, placeholder: 'Área 1', onChange: atualizarSetorDeAnalise });
var textoInformacoes = ui.Label('Digite as informações abaixo para Latitude e Longitude. As coordenadas também podem ser ajustadas clicando no mapa ao lado. Para executar o programa clique o botão.');
var textoLatLngDecimais = ui.Label('Centro do polígono - Latitude e Longitude em decimais');
var textoData = ui.Label('Data inicial e final: DD-MM-YYYY');
var textoNumeroImagens = ui.Label('Número de imagens disponíveis no período selecionado:');
var textoEixo = ui.Label('Eixo: |  Vazio = 0  | Cobertura vegetal completa: 1 |');
var textoPontoGrafico = ui.Label('Clique em um ponto do gráfico para ver a imagem da data');
var textboxDataInicial = ui.Textbox({ placeholder: 'Data inicial', value: dataInicial, style: { color: 'black', backgroundColor: 'lightgray' } });
var textboxDataFinal = ui.Textbox({ placeholder: 'Data final', value: dataFinal, style: { color: 'black', backgroundColor: 'lightgray' } });
var startDate = converterData(textboxDataInicial.getValue());
var endDate = converterData(textboxDataFinal.getValue());
var lng = 0;
var lat = 0;
var textboxLat, textboxLng, area, lb_seletor, seletor, index, painel, subPainel, subPainelData, subPanel3;
var poligono2 = ee.Geometry.Polygon(area_1);
var centroPoligono = poligono2.centroid();
var valorZoomMapa = 16;

var filtroNuvem = true;
var filtroNuvemCheckbox = ui.Checkbox({
  label: 'Filtro de nuvem',
  value: filtroNuvem,
  onChange: function (checked) {
    if (checked) {
      print('Filtro de nuvem ATIVADO (V)');
      filtroNuvem = true;
    } else {
      filtroNuvem = false;
      print('Filtro de nuvem DESATIVADO (F)');
    }
  }
});

centroPoligono.evaluate(function (resultado) {
  var coordenadas = resultado.coordinates;
  lng = parseFloat(coordenadas[0]);
  lat = parseFloat(coordenadas[1]);

  adicionarLatLngTextbox();
  carregarInformacoesMapa();
  carregarInformacoesPainel();
});

// Widgets de ativação dos parâmetros
var atualizarParametros = ui.Button('Clique para implementar os parâmetros inseridos', function () { });

// Funções
function atualizarCentroPoligono() {
  centroPoligono = poligono2.centroid();

  centroPoligono.evaluate(function (resultado) {
    var coordenadas = resultado.coordinates;
    lng = parseFloat(coordenadas[0]);
    lat = parseFloat(coordenadas[1]);

    textboxLat.setValue(lat);
    textboxLng.setValue(lng);

    carregarInformacoesMapa();
  });
}

function adicionarLatLngTextbox() {
  textboxLat = ui.Textbox({ placeholder: 'Digite a latitude', value: lat, style: { color: 'black', backgroundColor: 'lightgray' } });
  textboxLng = ui.Textbox({ placeholder: 'Digite a longitude', value: lng, style: { color: 'black', backgroundColor: 'lightgray' } });
}

function atualizarSetorDeAnalise(setorSelecionado) {
  switch (setorSelecionado) {
    case areas[0]:
      poligono2 = ee.Geometry.Polygon([area_1]);
      atualizarCentroPoligono();
      break;
    default:
      break;
  }
}

function converterData(value) {
  var data = value.split('-');
  var dia = parseInt(data[0], 10);
  var mes = parseInt(data[1], 10);
  var ano = parseInt(data[2], 10);
  return ee.Date.fromYMD(ano, mes, dia);
}

// Converte as coordenadas em número e atualiza o valor do textbox
function updateTextbox(coords) {
  var coordsLat = ee.Number(coords.lat).format('%.6f').getInfo();
  var coordsLng = ee.Number(coords.lon).format('%.6f').getInfo();
  textboxLat.setValue(coordsLat);
  textboxLng.setValue(coordsLng)
}

function carregarInformacoesMapa() {
  Map.clear();
  area = poligono2;

  // Centraliza o mapa
  Map.setCenter(lng, lat, valorZoomMapa);

  // Colore a borda do polígono de vermelho  
  var borda = ee.Image().byte().paint({
    featureCollection: poligono2,
    color: 1,
    width: 4
  });

  Map.addLayer(borda, { palette: ['red'] }, 'Borda do Polígono');
}

function carregarInformacoesPainel() {
  // Insere um Painel com texto, textbox, botão e chart
  painel = ui.Panel({ style: { width: '420px' } });
  ui.root.add(painel);
  subPainel = ui.Panel({ layout: ui.Panel.Layout.flow('horizontal') });
  subPainelData = ui.Panel({ layout: ui.Panel.Layout.flow('horizontal') });
  subPanel3 = ui.Panel({ layout: ui.Panel.Layout.flow('horizontal') });

  atualizarPaineis();
}

function atualizarPaineis() {
  painel.add(textoTitulo);
  painel.add(textoCidade);
  painel.add(filtroNuvemCheckbox);
  painel.add(textoInformacoesSelecaoSetor);
  painel.add(seletorSetor);
  painel.add(textoInformacoes);
  painel.add(parametrosBusca);
  painel.add(textoLatLngDecimais);
  subPainel.add(textboxLat).add(textboxLng);
  painel.add(subPainel);
  painel.add(textoData);
  subPainelData.add(textboxDataInicial).add(textboxDataFinal);
  painel.add(subPainelData);
  painel.add(atualizarParametros);
}

// Clique no mapa: Atualiza as coordenadas
Map.onClick(function (coords) { updateTextbox(coords) });

// Cálculo NDVI
var calcularNDVI = function (img) {
  var ndvi = img.normalizedDifference(['B8', 'B4']).rename('NDVI');
  return img.addBands(ndvi);
};

// Botão para atualizar o código para novos parâmetros Lat e Long 
atualizarParametros.onClick(function () {
  var lat = parseFloat(textboxLat.getValue());
  var lng = parseFloat(textboxLng.getValue());
  var startDate = converterData(textboxDataInicial.getValue());
  var endDate = converterData(textboxDataFinal.getValue());

  Map.clear();
  subPainel.clear();
  subPainelData.clear();
  painel.clear();
  atualizarPaineis();

  // Centraliza o mapa
  Map.setCenter(lng, lat, valorZoomMapa);

  // Colore a borda do polígono de vermelho  
  var borda = ee.Image().byte().paint({
    featureCollection: poligono2,
    color: 1,
    width: 4
  });

  Map.addLayer(borda, { palette: ['red'] }, 'Borda do Polígono');

  // Clique no mapa: Atualiza as coordenadas
  Map.onClick(function (coords) { updateTextbox(coords) });

  var dados_colecao;

  if (filtroNuvem) {
    dados_colecao = ee.ImageCollection(Sentinel2)
      .filterBounds(area)
      .filterDate(startDate, endDate)
      .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 10))
      .map(calcularNDVI);
  }
  else {
    dados_colecao = ee.ImageCollection(Sentinel2)
      .filterBounds(area)
      .filterDate(startDate, endDate)
      .map(calcularNDVI);
  }

  var numeroImagens = dados_colecao.size();

  print("Número de imagens: ", numeroImagens);

  // Checa o número de imagens antes de fazer os calculos
  numeroImagens.getInfo(function (valor) {
    if (valor > 1) {
      var labelNumeroImagens = ui.Label('Número de imagens disponíveis: ' + valor);
      painel.add(labelNumeroImagens);

      var chart22 = ui.Chart.image.series({
        imageCollection: dados_colecao.select('NDVI'),
        region: area,
        reducer: ee.Reducer.mean(),
        scale: 30
      }).setOptions({
        title: 'Vazio médio em função do tempo',
        pointSize: 5,
        vAxis: {
          minValue: 0,   // Defina o valor mínimo do eixo y
          maxValue: 1    // Defina o valor máximo do eixo y
        }
      });
      painel.add(chart22);
      painel.add(textoEixo);
      painel.add(textoPontoGrafico);
      chart22.onClick(function (data, val, nome) {
        Map.clear();
        Map.onClick(function (coords) { updateTextbox(coords) });
        print(data);

        // Imagem da data selecionada
        var datetime = ee.Date(data);
        var tci = { min: 0.0, max: 255, bands: ['TCI_R', 'TCI_G', 'TCI_B'] };
        var dados_colecao = ee.ImageCollection(Sentinel2).filterDate(datetime);
        var nova = ee.String(datetime.format('"YY MM dd"'));
        Map.addLayer(dados_colecao, tci, nova.getInfo());

        // Colore a borda do polígono de vermelho
        var borda = ee.Image().byte().paint({
          featureCollection: poligono2,
          color: 1,
          width: 4
        });

        Map.addLayer(borda, { palette: ['red'] }, 'Borda do Polígono');
      });
    } else {
      var label_null_img = ui.Label('Imagens insuficientes no período');
      painel.add(label_null_img);
    }
  });
});

Map.setOptions('SATELLITE');