# Datos y referencias · La Corona

## Estado a 26/12/2026

Se ha descargado un recorte real de alturas mediante el servicio oficial WCS del IGN. Se ha leído el GeoTIFF y comprobado su rango numérico, dimensiones, georreferenciación y aspecto del relieve mediante una vista de control.

La comprobación visual muestra un cráter y su entorno en la posición esperada de La Corona. El paquete no contiene una reconstrucción fotogramétrica, una textura fotográfica ni una medición de campo. La cámara artística y el recorte final pueden afinarse durante la implementación.

## Archivos

| Archivo | Función |
| --- | --- |
| `assets/terrain/la-corona-source.tif` | Recorte original recibido del servicio, sin modificaciones |
| `assets/terrain/la-corona-source.json` | Procedencia, petición reproducible, georreferenciación, estadísticas y checksum |

La versión optimizada para el navegador se generará al implementar el prototipo. No confundir la descarga del dato con una escena web ya construida.

## Datos comprobados en el archivo

| Campo | Valor |
| --- | --- |
| Servicio | IGN / IDEE, WCS de modelos digitales del terreno |
| Cobertura solicitada | `Elevacion4258_5` |
| Formato recibido | GeoTIFF, una banda de enteros con signo de 16 bits |
| Dimensiones | 888 columnas × 999 filas |
| CRS declarado por el GeoTIFF | WGS 84, EPSG:4326 |
| Orden de filas | De norte a sur |
| Longitud oeste / este | −13,515 / −13,475 grados |
| Latitud sur / norte | 29,160 / 29,205 grados |
| Separación angular aproximada | 0,000045045 grados por muestra |
| Alturas mínima / máxima observadas | 0 / 604 m en este recorte |
| NoData explícito detectado | Ninguno |
| Fecha de descarga | 26/12/2026 |
| Fecha de captura de este recorte | No identificada en el archivo recibido |

La altura máxima anterior describe este archivo y no pretende fijar la altitud oficial de la cumbre. El nombre de cobertura incluye «5» por su familia de resolución nominal; la entrega geográfica debe convertirse a proporciones métricas teniendo en cuenta la latitud.

## Fuentes oficiales consultadas

- Catálogo del servicio WCS: https://www.idee.es/csw-codsi-idee/srv/api/records/spaignwcs_mdt
- Capacidades: https://servicios.idee.es/wcs-inspire/mdt?request=GetCapabilities&service=WCS&version=2.0.1
- Descripción de la cobertura: https://servicios.idee.es/wcs-inspire/mdt?request=DescribeCoverage&service=WCS&version=2.0.1&coverageId=Elevacion4258_5
- Productos PNOA-LiDAR: https://pnoa.ign.es/web/portal/pnoa-lidar/productos-a-descarga
- Condiciones del IGN: https://www.ign.es/resources/licencia/Condiciones_licenciaUso_IGN.pdf
- Ficha geológica de referencia, IGME IC1017: https://info.igme.es/ielig/LIGInfo.aspx?codigo=IC1017

La consulta exacta que produjo el archivo está en el JSON. No hace falta volver a descargarlo para empezar.

## Créditos y trazabilidad

El servicio declara `CC BY 4.0 scne.es`. Mantener la referencia al IGN / Sistema Cartográfico Nacional y a la licencia tanto en los metadatos de derivados como en los créditos de la prueba. Para una publicación, completar la fórmula de atribución con la identificación y fechas del producto que correspondan a los datos utilizados; la fecha de descarga no equivale a la de captura.

En la prueba local, usar un crédito legible con enlaces al catálogo y a la licencia: «Datos de relieve: IGN / SCNE · CC BY 4.0. Tratamiento gráfico: Galvis Editorial». Cuando exista una atribución completa validada del producto, sustituir este crédito de trabajo por ella e indicar la obra derivada según las condiciones del IGN.

## Preparación para Codex

1. Verificar el checksum y leer el GeoTIFF original.
2. Usar las alturas como valores numéricos. Una imagen sombreada o una captura del visor no equivale a un mapa de alturas.
3. Conservar ceros válidos y comprobar si aparece NoData durante cualquier transformación posterior.
4. Generar un derivado de tamaño moderado, con orientación y unidades explícitas.
5. Documentar proyección o aproximación métrica local, resampling, recorte, eje vertical y cualquier exageración de altura.
6. Revisar visualmente el cráter para detectar inversión, reflejo o deformación de las proporciones.
7. Mantener la procedencia dentro del proyecto y cargar solo recursos locales optimizados en ejecución.

## Si más adelante se necesita otro recorte

Usar preferentemente el servicio o Centro de Descargas del IGN para conseguir un MDT de la misma zona con un contexto distinto. También se puede estudiar un producto de GRAFCAN con su disponibilidad y condiciones concretas. Esta posibilidad no obliga a combinar ambas fuentes.

Solo si el acceso automático queda bloqueado, pedir a HGR un GeoTIFF de elevaciones del terreno de La Corona y su entorno, junto con la ficha o enlace de procedencia. Especificar entonces la extensión exacta y el producto que falta. No pedirle que elija entre decenas de capas ni que descargue una nube LiDAR completa cuando un MDT sea suficiente.

## Fotografías: opcionales

Los datos de altura aportan la forma. Las fotografías pueden aportar dirección visual:

| Referencia | Qué ayuda a decidir |
| --- | --- |
| Una vista general de La Corona que le guste a HGR | Cámara, silueta y encuadre |
| Una vista del cráter | Lectura del interior y relación entre masas |
| Un detalle de picón, lava o roca | Escala aparente del grano y sensación mineral |

Bastan dos o tres imágenes. Una sola puede servir para varias decisiones. Guardarlas en `references/photos/` con una breve nota de origen y de lo que interesa. Las imágenes propias de HGR son especialmente útiles para definir su mirada.

Una foto de referencia no se incorpora automáticamente al hero como textura. Si se publica una imagen o un recorte de ella, comprobar que existe permiso para ese uso. La primera versión puede construirse por completo con geometría y color, sin fotografías.

## Lo que HGR necesita aportar ahora

Ningún dato geográfico adicional. Puede aportar fotografías si tiene preferencias de encuadre o textura; su ausencia no bloquea la implementación. La revisión artística de la primera prueba será más valiosa que acumular referencias antes de verla.
