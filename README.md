# Análise espectral de cana-de-açúcar com Sentinel-2 no Google Earth Engine
 
Este repositório reúne os códigos desenvolvidos para a coleta e a análise de dados de imagens do satélite Sentinel-2 (ESA), no contexto do projeto de iniciação científica sobre o comportamento espectral da cana-de-açúcar ao longo do ciclo de cultivo.

O presente trabalho foi realizado com apoio da Fundação de Amparo à Pesquisa do Estado de São Paulo (FAPESP), Brasil. Processo nº 2025/26284-2.

## Arquivos

Os três arquivos são scripts em JavaScript para serem executados no **Google Earth Engine (GEE) Code Editor** (https://code.earthengine.google.com).

| Arquivo | Descrição |
|---|---|
| `analise_areas_ndvi.js` | Código para a análise de NDVI de polígonos: gera a série temporal do índice para a área e o período selecionados. |
| `extracao_bandas.js` | Extração dos valores das 12 bandas espectrais do Sentinel-2 (B1, B2, B3, B4, B5, B6, B7, B8, B8A, B9, B11 e B12) para a área e o período de análise, com exportação dos dados. |
| `similaridade.js` | Algoritmo de similaridade espectral: classifica os pixels de uma imagem comparando-os com os valores de referência (média e desvio padrão por banda) de cada cluster. |

## Como usar

1. Acesse o GEE Code Editor com uma conta habilitada para o Earth Engine.
2. Crie um novo script e cole o conteúdo do arquivo desejado.
3. Defina a área de interesse (polígono) e o período de análise, conforme indicado nos comentários do código.
4. Execute o script (**Run**).

## Observações

- Os scripts não são executados localmente. Dependem da plataforma GEE e de suas coleções de imagens do Sentinel-2.
- As imagens passam por filtro de nuvens: seleção de cenas com porcentagem de pixels nublados inferior a 10% (`CLOUDY_PIXEL_PERCENTAGE`) e máscara de nuvens e cirrus pela banda `QA60`. Sombras de nuvens não são removidas automaticamente.
- No `similaridade.js`, os valores de referência dos clusters devem estar na mesma escala de reflectância da imagem (0 a 1). 