// 1. CONFIGURAÇÕES E DADOS DE REFERÊNCIA
var sentinelCol = ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED");
var dataInicio = '2024-09-29';
var dataFim = '2025-09-01';

// Defina aqui as bandas e os valores de referência desejados.

// Media e desvio padrão
var valuesCluster1 = {
  'B1': 0.10020000,
  'B2': 0.14060000,
  'B3': 0.19800000,
  'B4': 0.31080000,
  'B5': 0.36460000,
  'B6': 0.38625000,
  'B7': 0.41190000,
  'B8': 0.42880000,
  'B8A': 0.45330000,
  'B9': 0.45070000,
  'B11': 0.51300000,
  'B12': 0.37100000
}
var desvioPadraoCluster1 = {
  'B1': 0.01079417,
  'B2': 0.01520100,
  'B3': 0.02012037,
  'B4': 0.04990808,
  'B5': 0.05151488,
  'B6': 0.02750013,
  'B7': 0.02532128,
  'B8': 0.02812566,
  'B8A': 0.02748903,
  'B9': 0.02928917,
  'B11': 0.02642556,
  'B12': 0.01781768
}

var valuesCluster2 = {
  'B1': 0.03420000,
  'B2': 0.04440000,
  'B3': 0.08780000,
  'B4': 0.06980000,
  'B5': 0.14190000,
  'B6': 0.31070000,
  'B7': 0.36490000,
  'B8': 0.37800000,
  'B8A': 0.39530000,
  'B9': 0.39430000,
  'B11': 0.20560000,
  'B12': 0.10000000
}
var desvioPadraoCluster2 = {
  'B1': 0.00534254,
  'B2': 0.00887976,
  'B3': 0.01176193,
  'B4': 0.02204340,
  'B5': 0.02458267,
  'B6': 0.00983054,
  'B7': 0.01602760,
  'B8': 0.01675157,
  'B8A': 0.01452729,
  'B9': 0.01639184,
  'B11': 0.02525415,
  'B12': 0.02135609
}

var valuesCluster3 = {
  'B1': 0.03040000,
  'B2': 0.03740000,
  'B3': 0.07000000,
  'B4': 0.03720000,
  'B5': 0.09150000,
  'B6': 0.33090000,
  'B7': 0.43080000,
  'B8': 0.43090000,
  'B8A': 0.45320000,
  'B9': 0.44680000,
  'B11': 0.17800000,
  'B12': 0.07540000
}
var desvioPadraoCluster3 = {
  'B1': 0.00219672,
  'B2': 0.00399450,
  'B3': 0.00474722,
  'B4': 0.00557815,
  'B5': 0.01074124,
  'B6': 0.00907239,
  'B7': 0.01832397,
  'B8': 0.01473551,
  'B8A': 0.01608237,
  'B9': 0.01688033,
  'B11': 0.00827894,
  'B12': 0.00602533
}

var valoresReferencia = {
  'Cluster_1': { valor: valuesCluster1, desvioPadrao: desvioPadraoCluster1, color: '#FFFF00' },
  'Cluster_2': { valor: valuesCluster2, desvioPadrao: desvioPadraoCluster2, color: '#90EE90' },
  'Cluster_3': { valor: valuesCluster3, desvioPadrao: desvioPadraoCluster3, color: '#006400' },
};

var todasAsBandas = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B8A', 'B9', 'B11', 'B12'];
var bandasSelecionadas = todasAsBandas;
var checkboxWidgets = [];

// Informações de áreas e polígono de análise
var area_1 = [
  [-47.86142093020295, -21.119773250258437], [-47.86293072638944, -21.123397209872355], [-47.860978503688905, -21.124445140587184], [-47.8607076005784, -21.123994786349513], [-47.86057617233667, -21.123536924805887], [-47.86027730170379, -21.12313239971714], [-47.85998225871215, -21.12277961922432], [-47.85985024513756, -21.122507056198785], [-47.859815376420364, -21.122149270212734], [-47.8598047787336, -21.121745472439212], [-47.85969480816399, -21.12152779743278], [-47.859507053532944, -21.12128009789893], [-47.85936452670608, -21.121076399607183], [-47.859898286300044, -21.120781160833122], [-47.859617127985196, -21.120222719728453], [-47.86142093020295, -21.119773250258437]
];

var areas = ['Área 1'];


// 2. INTERFACE DO USUÁRIO (PAINEL)
var panel = ui.Panel({ style: { width: '380px', padding: '10px' } });
ui.root.add(panel);

panel.add(ui.Label('Segmentação Espectral', { fontSize: '20px', fontWeight: 'bold', color: '#2c3e50' }));
panel.add(ui.Label('1. Defina o local e data. 2. Gere o gráfico. 3. Clique no mapa ou gráfico para filtrar.', { fontSize: '12px', color: '#7f8c8d' }));

var lat, lng;
var valorZoomMapa = 16;
panel.add(ui.Label('Selecione a área', { fontSize: '20px', fontWeight: 'bold', color: '#2c3e50' }));
panel.add(ui.Select({ items: areas, placeholder: 'Área 1', onChange: atualizarSetorDeAnalise }));


// Checkbox das Bandas
var atualizarBandas = function () {
  var selecionadas = [];
  checkboxWidgets.forEach(function (cb) {
    if (cb.getValue() === true) {
      selecionadas.push(cb.getLabel());
    }
  });
  bandasSelecionadas = selecionadas;
  print('Bandas para análise:', bandasSelecionadas);
};

panel.add(ui.Label('Selecione as Bandas desejadas:', { fontSize: '20px', fontWeight: 'bold', color: '#2c3e50' }));
var checkboxPanel = ui.Panel({ layout: ui.Panel.Layout.flow('horizontal', true), style: { stretch: 'horizontal', padding: '5px' } });
// checkboxPanel.add(ui.Label('Selecione as Bandas desejadas:'), { fontWeight: 'bold', width: '100%' });
todasAsBandas.forEach(function (banda) {
  var cb = ui.Checkbox({
    label: banda,
    value: true,
    onChange: atualizarBandas,
    style: { margin: '2px 8px' }
  });
  checkboxWidgets.push(cb);
  checkboxPanel.add(cb);
});
panel.add(checkboxPanel);

var poligono = ee.Geometry.Polygon(area_1);
var centroPoligono = poligono.centroid();

centroPoligono.evaluate(function (resultado) {
  var coordenadas = resultado.coordinates;
  lng = parseFloat(coordenadas[0]);
  lat = parseFloat(coordenadas[1]);

  adicionarLatLngTextbox();
  carregarInformacoesMapa();
});

function atualizarSetorDeAnalise(setorSelecionado) {
  switch (setorSelecionado) {
    case areas[0]:
      poligono = ee.Geometry.Polygon([area_1]);
      atualizarCentroPoligono();
      break;
    default:
      break;
  }
}

function atualizarCentroPoligono() {
  centroPoligono = poligono.centroid();

  centroPoligono.evaluate(function (resultado) {
    var coordenadas = resultado.coordinates;
    lng = parseFloat(coordenadas[0]);
    lat = parseFloat(coordenadas[1]);

    txtLat.setValue(lat);
    txtLng.setValue(lng);

    carregarInformacoesMapa();
  });
}

function carregarInformacoesMapa() {
  Map.clear();

  // Centraliza o mapa
  Map.setCenter(lng, lat, valorZoomMapa);

  // Colore a borda do polígono de vermelho  
  var borda = ee.Image().byte().paint({
    featureCollection: poligono,
    color: 1,
    width: 4
  });

  Map.addLayer(borda, { palette: ['red'] }, 'Borda do Polígono');
}

// Subpainel de Coordenadas
var txtLat, txtLng, coordPanel;

function adicionarLatLngTextbox() {
  txtLat = ui.Textbox('Latitude', lat);
  txtLng = ui.Textbox('Longitude', lng);

  var coordPanel = ui.Panel([txtLat, txtLng], ui.Panel.Layout.flow('horizontal'));
  panel.add(ui.Label('Coordenadas (Decimal):', { fontWeight: 'bold' }));
  panel.add(coordPanel);
}


// Subpainel de Datas
var txtStart = ui.Textbox('Início', dataInicio);
var txtEnd = ui.Textbox('Fim', dataFim);
var datePanel = ui.Panel([txtStart, txtEnd], ui.Panel.Layout.flow('horizontal'));
panel.add(ui.Label('Intervalo Temporal (AAAA-MM-DD):', { fontWeight: 'bold' }));
panel.add(datePanel);

// Tolerância - Desvio padrão
var txtEpsilon = ui.Textbox('Tolerância - Desvio padrão', '1.0');
panel.add(ui.Label('Tolerância - Desvio padrão (Nesse caso, se escolher 1.0, usa o desvio padrão original. Se digitar 2.0, será aceito o dobro do desvio)', { fontWeight: 'bold' }));
panel.add(txtEpsilon);

var btnRun = ui.Button({ label: 'GERAR TIMELINE DE NDVI', style: { stretch: 'horizontal', color: '#27ae60' } });
panel.add(btnRun);

var chartPanel = ui.Panel();
panel.add(chartPanel);


// 3. FUNÇÕES DE PROCESSAMENTO

// Cálculo do RMSE dinâmico baseado no objeto refValues
var calcularMascaraPorDesvio = function (image, refImage, stdImage, epsilon) {
  var moduloDaDiferenca = image.select(bandasSelecionadas).subtract(refImage).abs(); // |Imagem - Referência|
  var bandasDentroDoLimite = moduloDaDiferenca.lte(stdImage.multiply(epsilon)); // lte -> Less Than or Equal; epsilon igual a 1, será considerado o valor original do desvio padrão
  var mask = bandasDentroDoLimite.reduce(ee.Reducer.min()); // O pixel só serve se TODAS as bandas (and) estiverem dentro do limite

  return mask;
};


// Cálculo de NDVI para a série temporal
var addNDVI = function (image) {
  var ndvi = image.normalizedDifference(['B8', 'B4']).rename('NDVI');
  return image.addBands(ndvi).set('date', image.date().format('YYYY-MM-DD'));
};

// Função principal de aplicação do filtro no mapa com Verificação de Segurança
// --- FUNÇÃO DE APLICAÇÃO DO FILTRO (ATUALIZADA) ---
var applyFilterOnMap = function (date, specificPoint) {
  var epsilon = parseFloat(txtEpsilon.getValue());
  var targetDate = ee.Date(date);

  targetDate.format('YYYY-MM-DD').evaluate(function (dateStr) {
    var img;

    // Busca a imagem focada exatamente no ponto clicado
    // Se specificPoint for passado (pelo clique no mapa), é utilizado. 
    // Se não (pelo clique no gráfico), será utilizada a área selecionada.
    if (specificPoint) {
      img = sentinelCol
        .filterBounds(specificPoint)
        .filterDate(targetDate, targetDate.advance(1, 'day'))
        .mean()
        .divide(10000);
    } else {
      img = sentinelCol
        .filterBounds(poligono)
        .filterDate(targetDate, targetDate.advance(1, 'day'))
        .mean()
        .divide(10000);
    }

    img.bandNames().size().evaluate(function (size) {
      if (size === 0) {
        print('Nenhuma imagem disponível para ' + dateStr + ' neste local.');
        return;
      }

      Map.layers().reset();
      var visRGB = { bands: ['B4', 'B3', 'B2'], min: 0, max: 0.3 };
      Map.addLayer(img, visRGB, 'Imagem Original (' + dateStr + ')');

      var clusterKeys = Object.keys(valoresReferencia);
      var listaMascaras = [];
      var listaDistancias = [];

      // Calcular as máscaras e as distâncias para cada cluster
      clusterKeys.forEach(function (key) {
        var refData = valoresReferencia[key];

        // Cria a imagem de referência constante
        var valuesList = bandasSelecionadas.map(function (b) { return refData.valor[b] });
        var refImage = ee.Image.constant(valuesList).rename(bandasSelecionadas);

        // Cria a imagem de desvio padrão constante
        var stdList = bandasSelecionadas.map(function (b) { return refData.desvioPadrao[b] });
        var stdImage = ee.Image.constant(stdList).rename(bandasSelecionadas);

        // Sua função original de máscara (continua filtrando pelo desvio padrão + epsilon)
        var mask = calcularMascaraPorDesvio(img, refImage, stdImage, epsilon);
        listaMascaras.push(mask.rename(key));

        // Calcula a diferença/distância absoluta do pixel para a referência nas bandas selecionadas
        // Usamos o erro absoluto médio (MAE) entre as bandas como métrica de "diferença"
        var diferenca = img.select(bandasSelecionadas).subtract(refImage).abs().reduce(ee.Reducer.mean());

        // Se o pixel NÃO passou na máscara original, atribuímos uma distância "infinita" (ex: 999) 
        // para garantir que ele não seja escolhido como o "menor valor"
        var diferencaFiltrada = diferenca.where(mask.not(), 999);
        listaDistancias.push(diferencaFiltrada.rename(key));
      });

      // Transforma as listas de dados em imagens multibanda
      var imagemMascaras = ee.Image.cat(listaMascaras);
      var imagemDistancias = ee.Image.cat(listaDistancias);

      // Encontra o menor valor de distância entre todas as bandas
      var menorDistancia = imagemDistancias.reduce(ee.Reducer.min());

      // Aplicar as camadas no mapa garantindo a exclusividade
      clusterKeys.forEach(function (key, index) {
        var refData = valoresReferencia[key];

        // O pixel pertence a este cluster se:
        // 1. Ele passou na máscara original daquele cluster
        // 2. O índice da menor distância corresponde à posição deste cluster na lista
        var eOMaisProximo = imagemDistancias.select(key).eq(menorDistancia)
          .and(menorDistancia.lt(999));

        var mascaraExclusiva = imagemMascaras.select(key).and(eOMaisProximo);

        // Cria a camada visual colorida refinada
        var layer = ee.Image(1).visualize({ palette: [refData.color] }).updateMask(mascaraExclusiva);

        // Adiciona ao mapa
        Map.addLayer(layer, { opacity: 0.6 }, 'Similaridade Exclusiva: ' + key);
      });


      if (specificPoint) {
        Map.addLayer(specificPoint, { color: 'red' }, 'Ponto de Referência');
      } else {
        var borda = ee.Image().byte().paint({
          featureCollection: poligono,
          color: 1,
          width: 2
        });

        Map.addLayer(borda, { palette: ['red'] }, 'Polígono');
      }
    });
  });
};

// --- EVENTO DE CLIQUE NO MAPA (CORRIGIDO) ---
Map.onClick(function (coords) {
  // 1. Atualiza os textboxes visualmente
  txtLat.setValue(coords.lat.toFixed(6));
  txtLng.setValue(coords.lon.toFixed(6));

  // 2. Cria o objeto de ponto diretamente das coordenadas do clique
  var clickPoint = ee.Geometry.Point([coords.lon, coords.lat]);

  // 3. Pega a data atual do textbox de fim (ou a última clicada)
  var currentData = txtEnd.getValue();

  // 4. Executa o filtro passando o ponto exato para ignorar o delay do textbox
  applyFilterOnMap(currentData, clickPoint);
});

// --- AJUSTE NO CLIQUE DO CHART ---
// No chart.onClick, você deve chamar: applyFilterOnMap(xValue, null);

// 4. EVENTOS E INTERATIVIDADE

// Clique no botão "Gerar Timeline"
btnRun.onClick(function () {
  var start = ee.Date(txtStart.getValue());
  var end = ee.Date(txtEnd.getValue());
  var lat = parseFloat(txtLat.getValue());
  var lng = parseFloat(txtLng.getValue());

  var collection = sentinelCol
    .filterBounds(poligono)
    .filterDate(start, end)
    .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 10))
    .map(addNDVI);

  var chart = ui.Chart.image.series({
    imageCollection: collection.select('NDVI'),
    region: poligono,
    reducer: ee.Reducer.mean(),
    scale: 10
  }).setOptions({
    title: 'Série Temporal NDVI',
    vAxis: { title: 'NDVI' },
    hAxis: { format: 'MM-yy' },
    pointsVisible: true,
    lineWidth: 1,
    pointSize: 4,
  });

  chart.onClick(function (xValue) {
    if (xValue) {
      print('chart.onClick chamando applyFilterOnMap');
      applyFilterOnMap(xValue);
    }
  });

  chartPanel.clear();
  chartPanel.add(chart);
});

// Clique no Mapa para capturar novas coordenadas e atualizar o filtro
Map.onClick(function (coords) {
  print("_____ Map.onClick _____")
  txtLat.setValue(coords.lat.toFixed(6));
  txtLng.setValue(coords.lon.toFixed(6));

  // Usa a data que estiver definida no campo "Fim" para processar o novo local
  var currentData = txtEnd.getValue();
  applyFilterOnMap(currentData);
});

// 5. INICIALIZAÇÃO
Map.setOptions('SATELLITE');
Map.setControlVisibility({ layerList: true, zoomControl: true });
Map.style().set('cursor', 'crosshair');