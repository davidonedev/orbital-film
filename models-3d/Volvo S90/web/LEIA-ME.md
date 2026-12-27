# Volvo S90 — versão para a web (carro "Sedã" do simulador)

O site usa `public/models/volvo-s90.glb`: 2,7 MB · ~566 mil triângulos · texturas 1024 px (WebP) · Draco.
Gerado a partir de `../Volvo S90.blend` (o .blend original não é alterado).

O que a conversão faz (`export_volvo.py`, Blender 4.5 LTS em modo sem interface):
- Remove marcas: emblema e logo da grade, letreiros traseiros, logo no farol, emblemas das rodas e do volante, câmbio de cristal (Orrefors).
- Bandeirinha azul/amarela da grade → preta. Telas do painel (capturas da interface Volvo com logos Google/Spotify) → tela escura neutra.
- Vidros das janelas → material "Glass" transparente (o simulador aplica a película neles). Espelho do retrovisor → cromado; câmera e vidro do painel → "Lens Glass" (sem película).
- Faróis e lanternas: o site não renderiza transmissão, então os vidros das luzes viram lentes transparentes
  ("Lens Clear", "Lens Red", "Lens Amber" — sem "glass" no nome, para não receberem película), o miolo do farol
  fica metálico e as luzes ficam acesas: rodagem em "T" branca na frente e lanternas vermelhas atrás.
- Interior bege (Tan) e pintura branca perolada, para a película aparecer bem.
- Suavização (1 nível) só na lataria e vidros; interior e rodas reduzidos a 25%.

Comando usado:
  blender -b "Volvo S90.blend" --python export_volvo.py -- volvo-final-raw.glb 1 0.25
  npx @gltf-transform/cli optimize volvo-final-raw.glb ../../../public/models/volvo-s90.glb --compress draco --texture-compress webp --texture-size 1024 --simplify false --join false --flatten false --instance false --palette false

Licença: CC BY 4.0 (lazercar). Dar crédito ao autor e informar que foi modificado (feito no ícone "i" do simulador e em public/models/CREDITS.md).
