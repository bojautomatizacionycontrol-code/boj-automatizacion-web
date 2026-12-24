# BOJ · Venta y entrega de TIA Portal, S7-300/400 y AutoCAD

El checkout argentino y Hotmart son independientes. Sin variables privadas válidas, el sitio solo ofrece el enlace de Hotmart de cada nivel. Las URLs de Hotmart se mantienen en VITE_TIA_LEVEL_ONE_CHECKOUT_URL, VITE_TIA_LEVEL_TWO_CHECKOUT_URL y VITE_TIA_LEVEL_THREE_CHECKOUT_URL.

## Dibujo en AutoCAD · Nivel 1

AutoCAD usa la cuenta de BOJ y el identificador interno `6`. El precio de USD 29 se convierte a pesos mediante `shared/tia-prices.js`. El ZIP del taller y el manual PDF se distribuyen con enlaces firmados independientes.

1. Aplicar `server/tia/autocad.sql` a la base D1 del entorno. Solo crea la tabla `autocad_orders` y sus índices si no existen.
2. Ejecutar `node scripts/tia-kv-autocad.mjs --dry-run "<directorio de venta>"` para validar los dos originales de `server/tia/assets.json`. Para comprobar las descargas localmente, definir `BOJ_AUTOCAD_QA_DIR` con ese directorio y ejecutar `node --test test/tia-autocad.test.mjs`. La prueba sustituye los proveedores externos por servicios en memoria.
3. En producción, comprobar la identidad de `boj-tia-assets-prod` y usar en un único proceso local `TIA_MODE=live`, `CLOUDFLARE_ACCOUNT_ID`, `TIA_KV_PROD_NAMESPACE_ID` y `TIA_KV_PROD_API_TOKEN` temporal. En el comando del paso 2 sustituir `--dry-run` por `--upload-prod=<id>` y luego por `--verify-prod=<id>`. El comando limita las operaciones a las dos claves de AutoCAD. Confirmar `remoteVerified: 2` y revocar la credencial. Evitar cargas concurrentes.
4. Desplegar el sitio con `/api/tia` y `/api/tia-delivery` antes de habilitar la venta con `TIA_AUTOCAD_ENABLED=1` en el Worker. Comprobar `"autocad":true` en `/api/tia?action=config` y el acceso a `/cursos/autocad#ac-compra`. Para pausar ventas manteniendo entregas, reintentos y recuperación, usar `TIA_AUTOCAD_ENABLED=delivery`.

## Diagnóstico S7-300/400 con STEP 7 Classic

El curso comparte la cuenta de Mercado Pago y el Worker de BOJ. El identificador interno `5` distingue esta compra de las ofertas de TIA Portal. El precio en pesos se calcula en `shared/tia-prices.js` a partir de USD 49 y del tipo de cambio del sitio.

1. Aplicar `server/tia/s7.sql` en la base D1 del entorno que ya tiene `server/tia/d1.sql`. La tabla independiente `s7_orders` conserva las compras de este curso.
2. El único archivo es el ZIP bilingüe completo con simulador, manuales y proyecto de práctica. Verificar el tamaño y la huella del ZIP contra `server/tia/assets.json` en `5.zip`. Guardar el archivo original con la clave `tia/s7-300-400/<sha256>.zip` y los metadatos `{sha256, bytes}` en el KV privado del Worker. Verificar la lectura y la huella. Para la prueba local, incluir en `.local-tia/manifest.json` la entrada `"5": {"zip": "<ruta absoluta al ZIP>"}`.
3. Actualizar el sitio y el servicio de correo `/api/tia-delivery` antes de activar la venta con `TIA_S7_ENABLED=1` en el Worker. Con la función activa, `GET /api/tia?action=config` incluye `"s7":true`. La simulación local en `/cursos/s7-300-400` se habilita por la presencia del ZIP en el manifiesto local.
4. Para pausar nuevas ventas y conservar entregas, reintentos y recuperación, usar `TIA_S7_ENABLED=delivery`. El valor `0` o la ausencia de la variable excluyen la tabla S7. Mantener el modo de entrega si ya existen compras.

## Vista previa en la PC de BOJ

El archivo local .local-tia/manifest.json enlaza los ZIP y PDF de cada nivel. Esta carpeta está excluida de Git y Vercel. El Nivel 2 se empaquetó a partir del HTML final. Mantener los originales en su ubicación.

Desde la raíz del proyecto, ejecutar npm run build y luego node scripts/preview-tia.mjs 4187. Abrir [Nivel 1](http://127.0.0.1:4187/cursos/tia-portal#tia-compra), [Nivel 2](http://127.0.0.1:4187/cursos/tia-portal-nivel-2#tia-compra) o [Nivel 3](http://127.0.0.1:4187/cursos/tia-portal-nivel-3#tia-compra).

Usar datos ficticios. El simulador y el buzón funcionan exclusivamente en la interfaz local. Los registros viven en memoria y se borran al cerrar el servidor. Los enlaces a Hotmart son reales. No compartir esta instancia mediante túneles ni exponer el buzón de prueba en Internet.

## Entrega directa con Cloudflare

Las fichas usan una API del mismo origen. La segunda función, api/tia-delivery.js, solo acepta solicitudes de correo firmadas por el Worker. La función api/tia.js admite consulta de configuración, alta de pedidos, estado y recuperación. Autentica esas solicitudes ante el Worker con una clave privada. El navegador nunca recibe esa clave ni los datos privados del pedido. La entrega se hace desde el Worker para que los ZIP de varios MB no pasen por Vercel.

1. Preparar un espacio de prueba Workers KV clásico llamado boj-tia-assets-test sin rutas públicas y una base de prueba D1 llamada boj-tia-orders-test. Mantener la base y los secretos de producción separados. Crear las tablas una sola vez en la base vacía con server/tia/d1.sql. Los límites por IP y correo se guardan como valores HMAC con caducidad. Los pedidos contienen nombre y correo. Utilizar solo datos ficticios durante la prueba.
2. El manifiesto assets.json contiene tamaño y SHA-256 de cada objeto. Ejecutar `node scripts/tia-kv-upload.mjs --dry-run` para cotejar los seis originales. Para la carga privada, definir únicamente en el proceso local TIA_MODE=test, CLOUDFLARE_ACCOUNT_ID, TIA_KV_TEST_NAMESPACE_ID y TIA_KV_TEST_API_TOKEN restringido a KV de la cuenta. Usar `node scripts/tia-kv-upload.mjs --upload-test=<id>` con el mismo identificador del espacio aislado, sin otros escritores. El script se detiene ante datos ajenos. Comprobar por lectura y SHA-256 con `--verify-test=<id>`. No vincular el espacio a servicios públicos ni guardar el token de gestión en el Worker.
3. El archivo wrangler.example.jsonc es una plantilla sin rutas activas. El Worker necesita los enlaces ORDERS a D1 y FILES a KV. Mantener desactivados los registros con URLs completas y el seguimiento de clics en los correos. Las URL de descarga contienen credenciales temporales. Cada enlace dura siete días y se puede renovar desde la ficha. El Worker vuelve a consultar el pago antes de transmitir el archivo. Una reversión no elimina las copias ya descargadas.
4. Solo con autorización para una prueba externa, preparar un origen HTTPS de prueba sin redirecciones. Mantener la vista web protegida. Las únicas rutas del Worker que deben recibir solicitudes externas sin el secreto del proxy son POST /api/tia?action=webhook (firma de Mercado Pago) y GET /api/tia?action=download&token=… (enlace firmado). En el panel de Mercado Pago configurar las [notificaciones de órdenes](https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/notifications) de prueba. Verificar la firma, el identificador, la respuesta de Orders y la persistencia. El programador interno del Worker revisa hasta cuatro pendientes cada cinco minutos, también si falló el envío del correo. No tiene URL de reintento pública.
5. Antes de permitir ventas, verificar el retorno HTTPS de los tres niveles en una ventana privada, sin ingresar a la cuenta vendedora y solo con [tarjetas de prueba](https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/integration-test/test-purchase-with-card). Confirmar que el correo llegue al buzón de prueba autorizado, que sea legible y que las descargas coincidan con los originales. Repetir con notificaciones duplicadas, pedido pendiente, rechazo, devolución y reenvío.

| Dónde | Configuración |
| --- | --- |
| Sitio y Worker | TIA_MODE (test o live), TIA_ORIGIN (origen web HTTPS), TIA_WORKER_ORIGIN (origen HTTPS del Worker), TIA_PROXY_SECRET (mínimo 32 caracteres aleatorios). Ambos orígenes sin barra final. |
| Worker | TIA_SIGNING_SECRET de al menos 32 caracteres independiente del proxy. MP_APPLICATION_ID, MP_COLLECTOR_ID, MP_ACCESS_TOKEN y MP_WEBHOOK_SECRET del mismo entorno. Copiar MP_APPLICATION_ID del campo «N.º de la aplicación» en Credenciales del entorno seleccionado. El identificador que muestra la URL del panel puede ser diferente. Las credenciales de prueba y reales pueden tener el mismo prefijo. Se verifica que la cuenta de prueba sea argentina y tenga la marca test_user antes de crear órdenes. |
| Sitio y Worker | TIA_MAIL_SECRET es una clave aleatoria de al menos 32 caracteres, distinta de las demás y específica de cada entorno. El Worker firma la hora y el contenido de cada petición a /api/tia-delivery. Vercel valida firma, antigüedad, modo, enlaces y destinatarios. En prueba ambos lados requieren TIA_TEST_EMAIL, único destinatario permitido. |
| Vercel | RESEND_API_KEY, CONTACT_FROM_EMAIL verificado y CONTACT_TO_EMAIL para avisos a BOJ. Los secretos del proveedor de correo permanecen en Vercel. El adaptador de correo directo del Worker solo se utiliza cuando se omite TIA_MAIL_SECRET y se configuran estos tres valores directamente en el Worker. BOJ usa la vía firmada. |
| Vercel | VERCEL_ENV automático. Solo producción admite live en https://www.bojautomatizacion.com. Mantener todos los secretos fuera de variables VITE, chats y control de versiones. |

## Cobro en Argentina

El servidor envía una [orden](https://www.mercadopago.com.ar/developers/es/reference/online-payments/checkout-pro/create-order/post) a `POST /v1/orders`. El UUID del pedido identifica el intento y evita duplicarlo si se reenvía la misma solicitud. Se piden hasta tres cuotas, sin ofrecer financiación a cargo de BOJ. La disponibilidad efectiva y el interés dependen de la tarjeta y de Mercado Pago. El plazo de acreditación se configura en la cuenta vendedora.

Para liberar los archivos se verifica por API la orden exacta, su vendedor y aplicación, ARS, país y precio. Deben estar acreditadas tanto la orden como sus transacciones por el total de la compra. El retorno al sitio y los mensajes del navegador no autorizan descargas. Los pedidos sin confirmar pueden conciliarse en segundo plano al regresar y mediante el programador. Los reembolsos parciales también suspenden la entrega.

## Reintentos y recuperación de acceso

En producción el Worker boj-tia-cursos utiliza ORDERS en boj-tia-orders-prod y FILES en boj-tia-assets-prod. El webhook de órdenes apunta a la ruta /api/tia?action=webhook del Worker. No se debe dirigir al proxy de Vercel. La programación interna de Cloudflare es `*/5 * * * *`. El código registra por separado la entrega al alumno y el aviso a BOJ. Si falla el segundo, el próximo ciclo retoma ese envío sin repetir la entrega ya registrada.

Cada ejecución procesa hasta cuatro pedidos. Revisa durante dos días las órdenes pendientes, rechazadas o canceladas que tienen identificador remoto. Los pedidos aprobados con correo pendiente continúan en la cola mientras corresponda. Si hay demoras, revisar el historial de ejecuciones en Cloudflare, la respuesta de Vercel y el estado del envío en Resend. La aceptación por el proveedor no garantiza recepción en el buzón. No registrar direcciones de correo, firmas ni enlaces personales en los diagnósticos.

«Recuperar mi acceso» solicita la dirección utilizada en BOJ y vuelve a verificar la aprobación con Mercado Pago. Envía un único correo con los niveles vigentes y enlaces individuales de siete días. La respuesta normal no revela si existe una compra. Hay un máximo de tres solicitudes por correo por hora y quince por IP cada diez minutos. Ante un error de envío de recuperación, el alumno puede volver a solicitar los enlaces. El programador atiende las entregas originales y los avisos de venta. Las compras de Hotmart se recuperan en Hotmart.

## Control de publicación

Antes de publicar, comprobar el remitente, la recepción, las condiciones de acreditación de la cuenta, los textos de privacidad y venta, el dominio de descarga y la separación de entornos. Los importes ARS se fijan en shared/tia-prices.js a $1.655 por dólar. Los pedidos conservan su importe original. Verificar después del despliegue que GET /api/tia?action=config responda con el modo live, que /api/tia-delivery rechace un POST sin firma con 401 y que ambos servicios se ejecuten directamente en el dominio canónico sin redirigir. Probar los tres retornos, la recuperación y los enlaces internacionales. La vista previa local usa el modo demo y no puede validar el dominio real. Con ventas activas, retirar el acceso a nuevas compras sin interrumpir la entrega ni la recuperación de pedidos existentes.

## Comprobación de Orders sin publicar

El programa local `scripts/tia-orders-sandbox.mjs` requiere `TIA_MODE=test`, `MP_TEST_ACCESS_TOKEN`, `MP_TEST_SELLER_ID` y `MP_TEST_APPLICATION_ID` solo en el entorno del proceso. Nunca utilizar claves de producción. Comprueba que el vendedor esté marcado como usuario de prueba de Argentina. Ante dudas interrumpe la prueba. El comando `node scripts/tia-orders-sandbox.mjs create 1` genera una orden del Nivel 1 y comprueba su lectura y las condiciones de financiación. Admite también 2 y 3. Solo muestra la dirección del checkout de prueba si coinciden la orden y las condiciones de pago. La instrucción de verificación que imprime permite consultar el resultado. Si no hay un origen HTTPS de prueba se omiten los retornos. La prueba de este comando no demuestra que el webhook ni los correos hayan llegado.

## Pruebas locales

- npm test
- npm run build
- Con la vista previa en ejecución, node scripts/check-tia-preview.mjs 4187
- Para probar todo el recorrido del Worker, instalar Miniflare 4 en un directorio de prueba independiente y ejecutar `node scripts/check-tia-worker.mjs <directorio>` desde este proyecto. El script utiliza D1 y KV locales, bloquea la salida de red y comprueba los archivos del manifiesto.

Los resultados de la prueba de integración local verifican el contenido descargado por SHA-256. Los adaptadores de Mercado Pago y Resend usan respuestas simuladas durante estas pruebas.

## Medición del piloto de Nivel 1

En la ficha en español, el enlace de publicidad con `#tia-muestra` abre la práctica de Marcha y Paro. Si el navegador quita el fragmento y conserva una campaña válida con `utm_medium=paid_social`, se usa la misma sección. Un ancla explícita de compra o retorno tiene prioridad.

Para ver el uso, ejecutar [motor-report.sql](motor-report.sql) en la consola privada de D1 de `boj-tia-orders-prod`. Agrupa los últimos 30 días por fecha de primera visualización (Argentina), origen, medio y campaña. Excluye el origen interno `qa_boj`. Las tres columnas principales son:

- `controles_visibles` indica que al menos el 75 % del grupo de pulsadores quedó visible en una pestaña activa, o se usó la práctica.
- `arranques` cuenta los recorridos en que se encendió el motor. Dividirlo por los controles visibles da el porcentaje que lo probó.
- `arranque_y_paro` requiere detener con Paro el motor que estaba en marcha. Abrir la página o presionar Paro con el motor detenido no basta.

El servidor deduplica cada etapa por código de recorrido, incluso con mensajes fuera de orden. El navegador conserva hasta ocho campañas durante siete días desde el primer registro de cada una. Volver sin etiquetas mantiene el recorrido vigente. Los códigos miden recorridos de navegador, no personas identificadas. Cambiar de navegador o borrar sus datos puede generar otro recorrido. Si se bloquea el almacenamiento local, se activa GPC o se indica DNT, se puede practicar sin registrar la actividad.

La tabla `tia_n1_motor` está separada de las aperturas de lecciones. Las últimas columnas del informe indican si se abrió cada lección desde que se vio la práctica. El informe de ventas que sigue requiere abrir una lección completa. Ir del motor directo al pago no cuenta como apertura. La vista local `/vista-piloto-n1` solo usa datos de prueba.

El navegador registra la apertura de Enclavamiento o TON mediante `POST /api/tia?action=sample-open`. El proxy sólo permite solicitudes del sitio y el Worker limita los envíos mediante un identificador con hash. El identificador del recorrido también se guarda con hash. Las tablas de medición sólo contienen etiquetas de campaña, marcas de tiempo y la referencia interna al pedido. El informe no expone datos de contacto ni identificadores.

La primera apertura registrada fija la campaña. Cada recorrido admite una apertura por lección y puede asociarse a checkouts de Nivel 1 iniciados en los siete días siguientes. Un checkout se cuenta cuando el servidor guarda la orden emitida por Mercado Pago. Una compra se cuenta cuando el servidor guarda la acreditación verificada con el proveedor. El informe distingue pagos aprobados alguna vez, pagos aprobados vigentes y devoluciones o contracargos. Los importes son el precio de los pedidos vigentes en ARS, previo a cargos del procesador.

En un entorno aislado, aplicar `server/tia/funnel.sql` después del esquema de órdenes. Ejecutar `server/tia/funnel-report.sql` en la consola privada de D1 para consultar el agregado por campaña de los últimos 30 días de apertura. No hay una ruta pública de lectura del informe. La atribución de compras por Hotmart requiere su propio reporte.
