# Volvo S90 — versão para a web (ainda NÃO usada no site)

`volvo-s90-web.glb`: 2,9 MB · ~476 mil triângulos · texturas 1024 px (WebP) · Draco.
Gerado a partir de `../Volvo S90.blend` (o .blend original não foi alterado).

O que a conversão faz (`export_volvo.py`, Blender 4.5 LTS em modo sem interface):
- Remove marcas: emblema e logo da grade, letreiros traseiros, logo no farol, emblemas das rodas e do volante, câmbio de cristal (Orrefors).
- Bandeirinha azul/amarela da grade → preta. Telas do painel (capturas da interface Volvo com logos Google/Spotify) → tela escura neutra.
- Vidros das janelas → material "Glass" transparente (o simulador aplica a película neles). Espelho do retrovisor → cromado; câmera, vidro do painel e lanterna → "Lens Glass" (sem película).
- Interior bege (Tan) e pintura branca perolada, para a película aparecer bem.
- Suavização (1 nível) só na lataria e vidros; interior e rodas reduzidos a 25%.

Comando usado:
  blender -b "Volvo S90.blend" --python export_volvo.py -- volvo-final-raw.glb 1 0.25
  npx @gltf-transform/cli optimize volvo-final-raw.glb volvo-s90-web.glb --compress draco --texture-compress webp --texture-size 1024 --simplify false --join false --flatten false --instance false --palette false

Licença: verificar na página do Sketchfab (CC Attribution segundo a API) e no Google Drive do autor antes de publicar; dar crédito ao autor (lazercar) e informar que foi modificado.
